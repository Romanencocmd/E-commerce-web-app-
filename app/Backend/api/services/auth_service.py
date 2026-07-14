from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from hmac import compare_digest

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.Backend.api.core.config import settings
from app.Backend.api.core.security import (
    TokenValidationError,
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_csrf_token,
    generate_email_verification_code,
    generate_token_id,
    hash_email_verification_code,
    hash_password,
    hash_token_id,
    verify_email_verification_code,
    verify_password_and_update,
)
from app.Backend.api.models.auth_session import AuthSession
from app.Backend.api.models.cart import Cart
from app.Backend.api.models.user import User
from app.Backend.api.schemas.user import PasswordResetConfirm, UserCreate, UserLogin, UserOut


VERIFICATION_CODE_TTL_MINUTES = 15
MAX_VERIFICATION_ATTEMPTS = 5
PASSWORD_RESET_CODE_TTL_MINUTES = 15
MAX_PASSWORD_RESET_ATTEMPTS = 5
DUMMY_PASSWORD_HASH = hash_password("not-a-real-user-password-9Q!")


@dataclass(frozen=True)
class SessionTokens:
    access_token: str
    access_expires_in: int
    refresh_token: str
    csrf_token: str
    refresh_expires_at: datetime


def user_display_name(user: User) -> str:
    if user.name:
        return user.name

    return user.email.split("@")[0].replace(".", " ").replace("_", " ").title() or "Customer"


def serialize_user(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        name=user_display_name(user),
        birth_date=user.birth_date,
        avatar_url=user.avatar_url,
        is_email_verified=user.is_email_verified,
    )


def get_utc_now() -> datetime:
    return datetime.now(timezone.utc)


def as_utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def is_expired(expires_at: datetime | None) -> bool:
    if not expires_at:
        return True

    return as_utc(expires_at) <= get_utc_now()


def prepare_email_verification(user: User) -> str:
    code = generate_email_verification_code()
    user.email_verification_code_hash = hash_email_verification_code(code)
    user.email_verification_expires_at = get_utc_now() + timedelta(minutes=VERIFICATION_CODE_TTL_MINUTES)
    user.email_verification_attempts = 0
    return code


def prepare_password_reset(user: User) -> str:
    code = generate_email_verification_code()
    user.password_reset_code_hash = hash_email_verification_code(code)
    user.password_reset_expires_at = get_utc_now() + timedelta(minutes=PASSWORD_RESET_CODE_TTL_MINUTES)
    user.password_reset_attempts = 0
    return code


async def create_user(user_data: UserCreate, db: AsyncSession) -> tuple[User, str]:
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise ValueError("User already exists")

    user = User(
        email=user_data.email,
        name=user_data.name,
        birth_date=user_data.birth_date,
        hashed_password=hash_password(user_data.password),
        is_email_verified=False,
    )
    verification_code = prepare_email_verification(user)
    db.add(user)

    try:
        await db.flush()
        db.add(Cart(user_id=user.id))
        await db.commit()
    except IntegrityError as error:
        await db.rollback()
        raise ValueError("User already exists") from error

    await db.refresh(user)
    return user, verification_code


async def authenticate_user(user_data: UserLogin, db: AsyncSession) -> User | None:
    result = await db.execute(select(User).where(User.email == user_data.email))
    user = result.scalar_one_or_none()
    candidate_hash = user.hashed_password if user else DUMMY_PASSWORD_HASH
    password_matches, updated_hash = verify_password_and_update(user_data.password, candidate_hash)

    if not user or not password_matches:
        return None

    if updated_hash:
        user.hashed_password = updated_hash
        await db.commit()
        await db.refresh(user)

    return user


async def start_auth_session(user: User, db: AsyncSession) -> SessionTokens:
    refresh_token_id = generate_token_id()
    csrf_token = generate_csrf_token()
    refresh_expires_at = get_utc_now() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    auth_session = AuthSession(
        user_id=user.id,
        refresh_token_hash=hash_token_id(refresh_token_id),
        expires_at=refresh_expires_at,
    )
    db.add(auth_session)
    await db.flush()

    access_token, access_expires_in = create_access_token(user.id, auth_session.id)
    refresh_token = create_refresh_token(
        user.id,
        auth_session.id,
        refresh_expires_at,
        refresh_token_id,
        csrf_token,
    )
    await db.commit()
    return SessionTokens(
        access_token=access_token,
        access_expires_in=access_expires_in,
        refresh_token=refresh_token,
        csrf_token=csrf_token,
        refresh_expires_at=refresh_expires_at,
    )


async def rotate_auth_session(
    encoded_refresh_token: str | None,
    csrf_cookie: str | None,
    csrf_header: str | None,
    db: AsyncSession,
) -> tuple[User, SessionTokens]:
    if not encoded_refresh_token or not csrf_cookie or not csrf_header:
        raise TokenValidationError("Refresh credentials required")

    claims = decode_token(encoded_refresh_token, "refresh")
    token_csrf = claims.get("csrf")

    if not isinstance(token_csrf, str) or not compare_digest(csrf_cookie, csrf_header):
        raise TokenValidationError("Invalid CSRF token")

    if not compare_digest(token_csrf, csrf_cookie):
        raise TokenValidationError("Invalid CSRF token")

    try:
        user_id = int(claims["sub"])
        session_id = int(claims["sid"])
        refresh_token_id = str(claims["jti"])
    except (KeyError, TypeError, ValueError) as error:
        raise TokenValidationError("Invalid refresh token") from error

    result = await db.execute(
        select(AuthSession).where(AuthSession.id == session_id).with_for_update()
    )
    auth_session = result.scalar_one_or_none()

    if (
        not auth_session
        or auth_session.user_id != user_id
        or auth_session.revoked_at is not None
        or is_expired(auth_session.expires_at)
    ):
        raise TokenValidationError("Invalid or expired refresh token")

    if not compare_digest(auth_session.refresh_token_hash, hash_token_id(refresh_token_id)):
        auth_session.revoked_at = get_utc_now()
        await db.commit()
        raise TokenValidationError("Refresh token reuse detected")

    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()

    if not user or not user.is_email_verified:
        auth_session.revoked_at = get_utc_now()
        await db.commit()
        raise TokenValidationError("Account is not available")

    new_refresh_token_id = generate_token_id()
    new_csrf_token = generate_csrf_token()
    auth_session.refresh_token_hash = hash_token_id(new_refresh_token_id)
    auth_session.last_used_at = get_utc_now()
    access_token, access_expires_in = create_access_token(user.id, auth_session.id)
    refresh_token = create_refresh_token(
        user.id,
        auth_session.id,
        as_utc(auth_session.expires_at),
        new_refresh_token_id,
        new_csrf_token,
    )
    await db.commit()
    return user, SessionTokens(
        access_token=access_token,
        access_expires_in=access_expires_in,
        refresh_token=refresh_token,
        csrf_token=new_csrf_token,
        refresh_expires_at=as_utc(auth_session.expires_at),
    )


async def revoke_auth_session(auth_session: AuthSession, db: AsyncSession) -> None:
    if auth_session.revoked_at is None:
        auth_session.revoked_at = get_utc_now()
        await db.commit()


async def revoke_all_user_sessions(user_id: int, db: AsyncSession) -> None:
    await db.execute(
        update(AuthSession)
        .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
        .values(revoked_at=get_utc_now())
    )


async def verify_user_email(email: str, code: str, db: AsyncSession) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user:
        raise ValueError("Account not found")

    if user.is_email_verified:
        return user

    if user.email_verification_attempts >= MAX_VERIFICATION_ATTEMPTS:
        raise ValueError("Too many verification attempts. Request a new code.")

    if is_expired(user.email_verification_expires_at):
        raise ValueError("Verification code expired. Request a new code.")

    if not verify_email_verification_code(code, user.email_verification_code_hash):
        user.email_verification_attempts += 1
        await db.commit()
        raise ValueError("Invalid verification code")

    user.is_email_verified = True
    user.email_verification_code_hash = None
    user.email_verification_expires_at = None
    user.email_verification_attempts = 0
    await db.commit()
    await db.refresh(user)
    return user


async def resend_user_email_verification(email: str, db: AsyncSession) -> tuple[User, str]:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user:
        raise ValueError("Account not found")

    if user.is_email_verified:
        raise ValueError("Email is already verified")

    verification_code = prepare_email_verification(user)
    await db.commit()
    await db.refresh(user)
    return user, verification_code


async def request_user_password_reset(email: str, db: AsyncSession) -> tuple[User | None, str | None]:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user:
        return None, None

    reset_code = prepare_password_reset(user)
    await db.commit()
    await db.refresh(user)
    return user, reset_code


async def reset_user_password(reset_data: PasswordResetConfirm, db: AsyncSession) -> None:
    result = await db.execute(select(User).where(User.email == reset_data.email))
    user = result.scalar_one_or_none()

    if not user:
        raise ValueError("Invalid or expired reset code")

    if user.password_reset_attempts >= MAX_PASSWORD_RESET_ATTEMPTS:
        raise ValueError("Too many reset attempts. Request a new code.")

    if is_expired(user.password_reset_expires_at):
        raise ValueError("Invalid or expired reset code")

    if not verify_email_verification_code(reset_data.code, user.password_reset_code_hash):
        user.password_reset_attempts += 1
        await db.commit()
        raise ValueError("Invalid reset code")

    user.hashed_password = hash_password(reset_data.password)
    user.password_reset_code_hash = None
    user.password_reset_expires_at = None
    user.password_reset_attempts = 0
    await revoke_all_user_sessions(user.id, db)
    await db.commit()

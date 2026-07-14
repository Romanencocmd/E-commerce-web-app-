import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from hmac import compare_digest
from uuid import uuid4

import jwt
from fastapi import Header, HTTPException, status
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pwdlib.exceptions import UnknownHashError
from pwdlib.hashers.argon2 import Argon2Hasher
from pwdlib.hashers.bcrypt import BcryptHasher

from app.Backend.api.core.config import settings


password_hash = PasswordHash((Argon2Hasher(), BcryptHasher()))
TOKEN_REQUIRED_CLAIMS = ("aud", "exp", "iat", "iss", "jti", "nbf", "sid", "sub", "type")


class TokenValidationError(ValueError):
    pass


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password_and_update(plain_password: str, hashed_password: str) -> tuple[bool, str | None]:
    try:
        return password_hash.verify_and_update(plain_password, hashed_password)
    except (TypeError, UnknownHashError, ValueError):
        return False, None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    verified, _ = verify_password_and_update(plain_password, hashed_password)
    return verified


def generate_email_verification_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_email_verification_code(code: str) -> str:
    return hashlib.sha256(code.encode("utf-8")).hexdigest()


def verify_email_verification_code(code: str, code_hash: str | None) -> bool:
    if not code_hash:
        return False

    return compare_digest(hash_email_verification_code(code), code_hash)


def generate_csrf_token() -> str:
    return secrets.token_urlsafe(32)


def generate_token_id() -> str:
    return uuid4().hex


def hash_token_id(token_id: str) -> str:
    return hashlib.sha256(token_id.encode("utf-8")).hexdigest()


def create_access_token(user_id: int, session_id: int) -> tuple[str, int]:
    expires_in = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=expires_in)
    return _create_token(user_id, session_id, "access", expires_at), expires_in


def create_refresh_token(
    user_id: int,
    session_id: int,
    expires_at: datetime,
    token_id: str,
    csrf_token: str,
) -> str:
    return _create_token(
        user_id,
        session_id,
        "refresh",
        expires_at,
        token_id=token_id,
        extra_claims={"csrf": csrf_token},
    )


def _create_token(
    user_id: int,
    session_id: int,
    token_type: str,
    expires_at: datetime,
    *,
    token_id: str | None = None,
    extra_claims: dict[str, str] | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "sid": str(session_id),
        "type": token_type,
        "jti": token_id or generate_token_id(),
        "iss": settings.JWT_ISSUER,
        "aud": settings.JWT_AUDIENCE,
        "iat": now,
        "nbf": now,
        "exp": expires_at,
    }

    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(encoded_token: str, expected_type: str) -> dict:
    try:
        payload = jwt.decode(
            encoded_token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            audience=settings.JWT_AUDIENCE,
            issuer=settings.JWT_ISSUER,
            leeway=5,
            options={"require": list(TOKEN_REQUIRED_CLAIMS)},
        )
    except InvalidTokenError as error:
        raise TokenValidationError("Invalid or expired token") from error

    if payload.get("type") != expected_type:
        raise TokenValidationError("Invalid token type")

    try:
        int(payload["sub"])
        int(payload["sid"])
    except (KeyError, TypeError, ValueError) as error:
        raise TokenValidationError("Invalid token subject") from error

    return payload


async def require_admin_api_key(x_admin_key: str | None = Header(default=None)) -> None:
    if not settings.ADMIN_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin API key is not configured",
        )

    if not x_admin_key or not compare_digest(x_admin_key, settings.ADMIN_API_KEY):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid admin API key",
        )

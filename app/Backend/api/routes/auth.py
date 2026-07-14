from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.Backend.api.core.config import settings
from app.Backend.api.core.database import get_db
from app.Backend.api.core.security import TokenValidationError
from app.Backend.api.dependencies.auth import AuthContext, get_auth_context, get_current_user
from app.Backend.api.models.auth_session import AuthSession
from app.Backend.api.models.cart import Cart
from app.Backend.api.models.cartitem import CartItem
from app.Backend.api.models.user import User
from app.Backend.api.schemas.user import (
    AuthResponse,
    EmailVerificationRequest,
    PasswordResetChallengeResponse,
    PasswordResetConfirm,
    PasswordResetRequest,
    ResendVerificationRequest,
    UserCreate,
    UserLogin,
    UserOut,
    UserProfileUpdate,
    VerificationChallengeResponse,
)
from app.Backend.api.services.auth_service import (
    PASSWORD_RESET_CODE_TTL_MINUTES,
    VERIFICATION_CODE_TTL_MINUTES,
    SessionTokens,
    authenticate_user,
    create_user,
    request_user_password_reset,
    resend_user_email_verification,
    reset_user_password,
    revoke_auth_session,
    rotate_auth_session,
    serialize_user,
    start_auth_session,
    verify_user_email,
)
from app.Backend.api.services.email_service import send_password_reset_email, send_verification_email


router = APIRouter(prefix="/auth", tags=["Auth"])


def is_development() -> bool:
    return settings.ENVIRONMENT.lower() not in {"production", "prod"}


def set_auth_cookies(response: Response, tokens: SessionTokens) -> None:
    max_age = max(0, int((tokens.refresh_expires_at - datetime.now(timezone.utc)).total_seconds()))
    cookie_options = {
        "domain": settings.AUTH_COOKIE_DOMAIN,
        "expires": tokens.refresh_expires_at,
        "max_age": max_age,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite": settings.AUTH_COOKIE_SAMESITE.lower(),
    }
    response.set_cookie(
        key=settings.REFRESH_TOKEN_COOKIE_NAME,
        value=tokens.refresh_token,
        httponly=True,
        path="/auth",
        **cookie_options,
    )
    response.set_cookie(
        key=settings.CSRF_COOKIE_NAME,
        value=tokens.csrf_token,
        httponly=False,
        path="/",
        **cookie_options,
    )
    response.headers["Cache-Control"] = "no-store"


def clear_auth_cookies(response: Response) -> None:
    options = {
        "domain": settings.AUTH_COOKIE_DOMAIN,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite": settings.AUTH_COOKIE_SAMESITE.lower(),
    }
    response.delete_cookie(settings.REFRESH_TOKEN_COOKIE_NAME, path="/auth", httponly=True, **options)
    response.delete_cookie(settings.CSRF_COOKIE_NAME, path="/", httponly=False, **options)
    response.headers["Cache-Control"] = "no-store"


def auth_response(message: str, user: User, tokens: SessionTokens) -> dict:
    return {
        "message": message,
        "user": serialize_user(user),
        "access_token": tokens.access_token,
        "token_type": "bearer",
        "expires_in": tokens.access_expires_in,
    }


async def dispatch_verification_code(email: str, code: str) -> bool:
    try:
        return await send_verification_email(email, code)
    except Exception:
        return False


async def dispatch_password_reset_code(email: str, code: str) -> bool:
    try:
        return await send_password_reset_email(email, code)
    except Exception:
        return False


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, response: Response, db: AsyncSession = Depends(get_db)):
    try:
        user, verification_code = await create_user(user_data, db)
        email_sent = await dispatch_verification_code(user.email, verification_code)
        response.headers["Cache-Control"] = "no-store"
        return {
            "message": "Account created. Verify your email to continue.",
            "user": serialize_user(user),
            "requires_verification": True,
            "dev_verification_code": verification_code if is_development() and not email_sent else None,
            "verification_expires_minutes": VERIFICATION_CODE_TTL_MINUTES,
        }
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/login", response_model=AuthResponse)
async def login(user_data: UserLogin, response: Response, db: AsyncSession = Depends(get_db)):
    user = await authenticate_user(user_data, db)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_email_verified:
        raise HTTPException(status_code=403, detail="Email verification required")

    tokens = await start_auth_session(user, db)
    set_auth_cookies(response, tokens)
    return auth_response("Login successful", user, tokens)


@router.post("/verify-email", response_model=AuthResponse)
async def verify_email(
    verification_data: EmailVerificationRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    try:
        user = await verify_user_email(verification_data.email, verification_data.code, db)
        tokens = await start_auth_session(user, db)
        set_auth_cookies(response, tokens)
        return auth_response("Email verified", user, tokens)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/refresh", response_model=AuthResponse)
async def refresh_access_token(
    request: Request,
    response: Response,
    x_csrf_token: str | None = Header(default=None, alias="X-CSRF-Token"),
    db: AsyncSession = Depends(get_db),
):
    try:
        user, tokens = await rotate_auth_session(
            request.cookies.get(settings.REFRESH_TOKEN_COOKIE_NAME),
            request.cookies.get(settings.CSRF_COOKIE_NAME),
            x_csrf_token,
            db,
        )
    except TokenValidationError as error:
        clear_auth_cookies(response)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from error

    set_auth_cookies(response, tokens)
    return auth_response("Token refreshed", user, tokens)


@router.post("/resend-verification", response_model=VerificationChallengeResponse)
async def resend_verification(
    resend_data: ResendVerificationRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    try:
        user, verification_code = await resend_user_email_verification(resend_data.email, db)
        email_sent = await dispatch_verification_code(user.email, verification_code)
        response.headers["Cache-Control"] = "no-store"
        return {
            "message": "Verification code sent",
            "email": user.email,
            "requires_verification": True,
            "dev_verification_code": verification_code if is_development() and not email_sent else None,
            "verification_expires_minutes": VERIFICATION_CODE_TTL_MINUTES,
        }
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/password-reset/request", response_model=PasswordResetChallengeResponse)
async def request_password_reset(
    reset_data: PasswordResetRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    user, reset_code = await request_user_password_reset(reset_data.email, db)
    email_sent = False

    if user and reset_code:
        email_sent = await dispatch_password_reset_code(user.email, reset_code)

    response.headers["Cache-Control"] = "no-store"
    return {
        "message": "If that email exists, a reset code was sent.",
        "email": reset_data.email,
        "dev_reset_code": reset_code if is_development() and not email_sent else None,
        "reset_expires_minutes": PASSWORD_RESET_CODE_TTL_MINUTES,
    }


@router.post("/password-reset/confirm")
async def confirm_password_reset(
    reset_data: PasswordResetConfirm,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    try:
        await reset_user_password(reset_data, db)
        clear_auth_cookies(response)
        return {"message": "Password reset completed"}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return serialize_user(current_user)


@router.patch("/me", response_model=UserOut)
async def update_current_user(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    updated_fields = profile_data.model_fields_set

    if "name" in updated_fields and profile_data.name is not None:
        current_user.name = profile_data.name

    if "birth_date" in updated_fields:
        current_user.birth_date = profile_data.birth_date

    if "avatar_url" in updated_fields:
        current_user.avatar_url = profile_data.avatar_url

    await db.commit()
    await db.refresh(current_user)
    return serialize_user(current_user)


@router.delete("/me")
async def delete_current_user(
    response: Response,
    auth: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
):
    user_id = auth.user.id
    cart_result = await db.execute(select(Cart).where(Cart.user_id == user_id))
    cart = cart_result.scalar_one_or_none()

    if cart:
        await db.execute(delete(CartItem).where(CartItem.cart_id == cart.id))
        await db.delete(cart)

    await db.execute(delete(AuthSession).where(AuthSession.user_id == user_id))
    await db.delete(auth.user)
    await db.commit()
    clear_auth_cookies(response)
    return {"message": "Account deleted"}


@router.post("/logout")
async def logout(
    response: Response,
    auth: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
):
    await revoke_auth_session(auth.session, db)
    clear_auth_cookies(response)
    return {"message": "Logout successful"}

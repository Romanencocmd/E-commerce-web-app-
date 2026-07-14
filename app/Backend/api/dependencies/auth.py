from dataclasses import dataclass
from datetime import datetime, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.Backend.api.core.database import get_db
from app.Backend.api.core.security import TokenValidationError, decode_token
from app.Backend.api.models.auth_session import AuthSession
from app.Backend.api.models.user import User


bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthContext:
    user: User
    session: AuthSession


def unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Valid authorization token required",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_auth_context(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> AuthContext:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise unauthorized()

    try:
        claims = decode_token(credentials.credentials, "access")
        user_id = int(claims["sub"])
        session_id = int(claims["sid"])
    except (TokenValidationError, KeyError, TypeError, ValueError):
        raise unauthorized()

    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(User, AuthSession)
        .join(AuthSession, AuthSession.user_id == User.id)
        .where(
            User.id == user_id,
            User.is_email_verified.is_(True),
            AuthSession.id == session_id,
            AuthSession.revoked_at.is_(None),
            AuthSession.expires_at > now,
        )
    )
    row = result.one_or_none()

    if not row:
        raise unauthorized()

    user, auth_session = row
    return AuthContext(user=user, session=auth_session)


async def get_current_user(auth: AuthContext = Depends(get_auth_context)) -> User:
    return auth.user

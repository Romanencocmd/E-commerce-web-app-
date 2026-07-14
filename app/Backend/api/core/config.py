from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


APP_ROOT = Path(__file__).resolve().parents[3]

class Settings(BaseSettings):

    DATABASE_URL: str = "postgresql+asyncpg://ecommerce_user:change-this-password@localhost:5432/ecommerce_db"
    APP_NAME: str = "E-commerce API"
    secret_key: str = "change-this-session-secret"
    JWT_SECRET_KEY: str = "change-this-jwt-secret"
    JWT_ALGORITHM: str = "HS256"
    JWT_ISSUER: str = "vendora-api"
    JWT_AUDIENCE: str = "vendora-web"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    REFRESH_TOKEN_COOKIE_NAME: str = "vendora_refresh"
    CSRF_COOKIE_NAME: str = "vendora_csrf"
    AUTH_COOKIE_SECURE: bool = False
    AUTH_COOKIE_SAMESITE: str = "lax"
    AUTH_COOKIE_DOMAIN: str | None = None
    ENVIRONMENT: str = "development"
    REDIS_URL: str | None = None
    ADMIN_API_KEY: str | None = None
    BACKEND_CORS_ORIGINS: str = "http://127.0.0.1:5173,http://localhost:5173"
    ALLOWED_HOSTS: str = "127.0.0.1,localhost"
    SESSION_COOKIE_SECURE: bool = False
    SESSION_COOKIE_SAMESITE: str = "lax"
    SESSION_MAX_AGE_SECONDS: int = 604800
    SECURITY_HSTS_ENABLED: bool = False
    MAX_REQUEST_BODY_BYTES: int = 1048576
    AUTH_RATE_LIMIT_PER_MINUTE: int = 12
    API_RATE_LIMIT_PER_MINUTE: int = 240
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: str | None = None
    SMTP_PASSWORD: str | None = None
    SMTP_FROM_EMAIL: str | None = None
    SMTP_USE_TLS: bool = True
    model_config = SettingsConfigDict(env_file=APP_ROOT / ".env", env_file_encoding="utf-8")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.BACKEND_CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def allowed_hosts(self) -> list[str]:
        return [host.strip() for host in self.ALLOWED_HOSTS.split(",") if host.strip()]

    def validate_security_settings(self) -> None:
        if self.JWT_ALGORITHM not in {"HS256", "HS384", "HS512"}:
            raise RuntimeError("JWT_ALGORITHM must be an approved HMAC algorithm")

        if self.ACCESS_TOKEN_EXPIRE_MINUTES < 1 or self.ACCESS_TOKEN_EXPIRE_MINUTES > 30:
            raise RuntimeError("ACCESS_TOKEN_EXPIRE_MINUTES must be between 1 and 30")

        if self.REFRESH_TOKEN_EXPIRE_DAYS < 1 or self.REFRESH_TOKEN_EXPIRE_DAYS > 30:
            raise RuntimeError("REFRESH_TOKEN_EXPIRE_DAYS must be between 1 and 30")

        if self.AUTH_COOKIE_SAMESITE.lower() not in {"lax", "strict"}:
            raise RuntimeError("AUTH_COOKIE_SAMESITE must be lax or strict")

        if self.ENVIRONMENT.lower() not in {"production", "prod"}:
            return

        weak_values = {
            "secret_key": "change-this-session-secret",
            "JWT_SECRET_KEY": "change-this-jwt-secret",
        }

        for field, weak_value in weak_values.items():
            if getattr(self, field) == weak_value:
                raise RuntimeError(f"{field} must be changed before running in production")

        if len(self.JWT_SECRET_KEY) < 32:
            raise RuntimeError("JWT_SECRET_KEY must contain at least 32 characters in production")

        if not self.AUTH_COOKIE_SECURE:
            raise RuntimeError("AUTH_COOKIE_SECURE must be true in production")

settings = Settings()

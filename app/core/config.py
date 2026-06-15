from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    DATABASE_URL: str 
    APP_NAME: str = "E-commerce API"
    secret_key: str
    JWT_SECRET_KEY: str 
    JWT_ALGORITHM: str 
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REDIS_URL: str | None = None
    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
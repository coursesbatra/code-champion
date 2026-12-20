from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings read from .env (or real environment variables). The app won't start without DATABASE_URL."""

    database_url: str
    cors_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()

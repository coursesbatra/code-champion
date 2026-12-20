from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings read from .env. The app won't start without the database URL and the two secrets."""

    database_url: str
    cors_origin: str = "http://localhost:5173"
    environment: str = "development"

    # Two different secrets: a leaked access token secret can't be used to forge refresh tokens.
    access_token_secret: str
    refresh_token_secret: str
    access_token_minutes: int = 15
    refresh_token_days: int = 7

    # Used once, by: uv run python -m app.seed_admin
    admin_name: str = "Admin"
    admin_email: str | None = None
    admin_password: str | None = None

    model_config = SettingsConfigDict(env_file=".env")

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


settings = Settings()

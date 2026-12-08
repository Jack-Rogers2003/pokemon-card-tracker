from typing import Literal

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="CARDS_", env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://cards:cards@localhost:5432/cards"
    jwt_secret: str = "dev-only-change-me"  # noqa: S105
    jwt_ttl_minutes: int = 15
    refresh_token_ttl_days: int = 30
    refresh_cookie_secure: bool = False
    refresh_cookie_samesite: Literal["lax", "none"] = "lax"
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:8080"]

    # Image storage: R2 when r2_bucket is set, otherwise a local directory.
    local_image_dir: str = "../../data/images"
    r2_endpoint_url: str = ""
    r2_bucket: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""

    @model_validator(mode="after")
    def validate_refresh_cookie(self) -> "Settings":
        if self.refresh_cookie_samesite == "none" and not self.refresh_cookie_secure:
            raise ValueError("SameSite=None refresh cookies require Secure")
        return self

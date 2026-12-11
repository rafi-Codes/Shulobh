from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        env_prefix="",
    )

    database_url: str = "sqlite:///./shulobh.db"
    redis_url: str = "redis://localhost:6379/0"
    secret_key: str = "change-this-local-development-secret"
    payment_mode: str = "mock"
    sms_mode: str = "mock"

    merge_radius_km: float = 3
    merge_max_delivery_share: float = 0.30
    bid_window_hours: int = 4
    bid_binding_hours: int = 12
    waitlist_buffer: float = 1.10
    lock_in_moq: float = 0.90
    household_unit_cap: int = 2
    platform_fee_paisa: int = 1000
    max_delivery_attempts: int = 3
    award_weights: dict[str, float] = {
        "price": 0.70,
        "reliability": 0.20,
        "distance": 0.10,
    }
    environment: str = "development"
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:3100"]
    allowed_hosts: list[str] = ["localhost", "127.0.0.1", "testserver"]

    def validate_production(self) -> None:
        if self.environment.lower() not in {"development", "staging", "production"}:
            raise ValueError("ENVIRONMENT must be development, staging, or production.")
        if self.payment_mode not in {"mock", "live"}:
            raise ValueError("PAYMENT_MODE must be mock or live.")
        if self.sms_mode not in {"mock", "live"}:
            raise ValueError("SMS_MODE must be mock or live.")
        if self.environment == "production":
            if self.secret_key == "change-this-local-development-secret":
                raise ValueError("SECRET_KEY must be changed in production.")
            if self.database_url.startswith("sqlite"):
                raise ValueError("SQLite is not supported in production.")


settings = Settings()
settings.validate_production()

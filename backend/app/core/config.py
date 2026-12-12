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
    sms_provider_api_key: str | None = None
    sms_provider_from: str | None = None
    rapidapi_sms_verify_host: str = "sms-verify3.p.rapidapi.com"
    rapidapi_sms_verify_send_path: str = "/send-numeric-verify"
    payment_provider_api_key: str | None = None
    payment_webhook_secret: str | None = None
    verification_storage_dir: str = "./private_uploads"
    verification_max_bytes: int = 10 * 1024 * 1024
    otp_ttl_seconds: int = 300
    otp_max_attempts: int = 5
    otp_resend_cooldown_seconds: int = 30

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
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3100",
        "http://127.0.0.1:3100",
        "http://localhost:3101",
        "http://127.0.0.1:3101",
    ]
    allowed_hosts: list[str] = ["localhost", "127.0.0.1", "testserver"]

    def validate_production(self) -> None:
        if self.environment.lower() not in {"development", "staging", "production"}:
            raise ValueError("ENVIRONMENT must be development, staging, or production.")
        if self.payment_mode not in {"mock", "live"}:
            raise ValueError("PAYMENT_MODE must be mock or live.")
        if self.sms_mode not in {"mock", "rapidapi"}:
            raise ValueError("SMS_MODE must be mock or rapidapi.")
        if self.environment == "production":
            if self.secret_key == "change-this-local-development-secret":
                raise ValueError("SECRET_KEY must be changed in production.")
            if self.database_url.startswith("sqlite"):
                raise ValueError("SQLite is not supported in production.")
            if not self.allowed_hosts or "*" in self.allowed_hosts:
                raise ValueError("ALLOWED_HOSTS must be explicit in production.")
            if self.payment_mode == "mock":
                raise ValueError("PAYMENT_MODE=mock is not allowed in production.")
            if self.sms_mode == "mock":
                raise ValueError("SMS_MODE=mock is not allowed in production.")
            if self.sms_mode == "rapidapi" and not (
                self.sms_provider_api_key and self.sms_provider_from
            ):
                raise ValueError("RapidAPI SMS Verify key and host are required.")
            if self.payment_mode == "live" and not (
                self.payment_provider_api_key and self.payment_webhook_secret
            ):
                raise ValueError("Live payment provider credentials are required.")


settings = Settings()
settings.validate_production()

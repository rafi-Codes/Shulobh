import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.config import settings
from app.db.session import engine


def main() -> int:
    checks: dict[str, bool] = {
        "Environment is configured": settings.environment in {
            "development",
            "staging",
            "production",
        },
        "Secret differs from local default": (
            settings.environment != "production"
            or settings.secret_key != "change-this-local-development-secret"
        ),
        "Database is PostgreSQL in production": (
            settings.environment != "production"
            or not settings.database_url.startswith("sqlite")
        ),
        "Allowed hosts are explicit": (
            settings.environment != "production"
            or bool(settings.allowed_hosts)
            and "*" not in settings.allowed_hosts
        ),
        "Payment mode is live outside mock": (
            settings.environment != "production"
            or settings.payment_mode == "live"
        ),
        "SMS delivery is live outside mock": (
            settings.environment != "production"
            or settings.sms_mode == "rapidapi"
        ),
    }
    if settings.sms_mode == "rapidapi":
        checks["RapidAPI key is configured"] = bool(
            settings.sms_provider_api_key
        )
        checks["RapidAPI host is configured"] = bool(
            settings.sms_provider_from
        )

    try:
        with engine.connect() as connection:
            connection.exec_driver_sql("SELECT 1")
        checks["Database connection"] = True
    except Exception:
        checks["Database connection"] = False

    failed = False
    for label, passed in checks.items():
        print(f"{'[OK]' if passed else '[BLOCKED]'} {label}")
        failed = failed or not passed
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())

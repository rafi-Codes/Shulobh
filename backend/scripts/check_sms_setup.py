import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.config import settings


def main() -> int:
    checks = {
        "RapidAPI mode": settings.sms_mode == "rapidapi",
        "RapidAPI key": bool(settings.sms_provider_api_key),
        "RapidAPI host": bool(settings.sms_provider_from),
        "SMS Verify send route": bool(
            settings.rapidapi_sms_verify_send_path
        ),
    }
    failed = False
    for label, passed in checks.items():
        print(f"{'[OK]' if passed else '[BLOCKED]'} {label}")
        failed = failed or not passed
    if failed:
        print(
            "\nSet SMS_MODE=rapidapi, SMS_PROVIDER_API_KEY, "
            "SMS_PROVIDER_FROM=sms-verify3.p.rapidapi.com, and "
            "RAPIDAPI_SMS_VERIFY_SEND_PATH=/send-numeric-verify "
            "in backend/.env."
        )
        return 1
    print("\nRapidAPI SMS Verify configuration is ready.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

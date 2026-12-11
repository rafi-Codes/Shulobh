import secrets

from app.core.config import settings


def generate_otp() -> str:
    return "".join(str(secrets.randbelow(10)) for _ in range(6))


def send_sms(_phone: str, message: str) -> dict[str, object]:
    if settings.sms_mode == "live":
        raise RuntimeError("A live SMS provider is not configured.")
    return {"status": "mock_sent", "message": message}

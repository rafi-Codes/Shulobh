import secrets

import httpx

from app.core.config import settings


def generate_otp() -> str:
    return "".join(str(secrets.randbelow(10)) for _ in range(6))


def send_sms(_phone: str, message: str) -> dict[str, object]:
    if settings.sms_mode == "rapidapi":
        return send_rapidapi_verify_sms(_phone)
    if settings.sms_mode == "mock":
        return {"status": "mock_sent", "message": message}
    raise RuntimeError(f"Unsupported SMS mode: {settings.sms_mode}.")


def send_rapidapi_verify_sms(phone: str) -> dict[str, object]:
    if not settings.sms_provider_api_key or not settings.sms_provider_from:
        raise RuntimeError("RapidAPI SMS Verify credentials are not configured.")

    normalized = phone.strip().replace(" ", "").replace("-", "")
    if normalized.startswith("0"):
        normalized = "880" + normalized[1:]
    else:
        normalized = normalized.removeprefix("+")

    url = f"https://{settings.sms_provider_from}{settings.rapidapi_sms_verify_send_path}"
    headers = {
        "x-rapidapi-host": settings.sms_provider_from,
        "x-rapidapi-key": settings.sms_provider_api_key,
        "Content-Type": "application/json",
    }
    try:
        with httpx.Client(timeout=15) as client:
            response = client.post(url, json={"target": normalized}, headers=headers)
    except httpx.HTTPError as error:
        raise RuntimeError("RapidAPI SMS delivery request failed.") from error
    if response.status_code >= 400:
        raise RuntimeError(
            f"RapidAPI SMS delivery failed ({response.status_code})."
        )
    try:
        data = response.json()
    except ValueError as error:
        raise RuntimeError("RapidAPI returned an invalid response.") from error
    result = data if isinstance(data, dict) else {}

    def find_digit_code(value: object, depth: int = 0) -> str | None:
        if depth > 3:
            return None
        if isinstance(value, (int, str)):
            text = str(value)
            if len(text) == 6 and text.isdigit():
                return text
        if isinstance(value, dict):
            for key in (
                "pin",
                "code",
                "otp",
                "verification_code",
                "token",
            ):
                found = find_digit_code(value.get(key), depth + 1)
                if found:
                    return found
            for nested in value.values():
                found = find_digit_code(nested, depth + 1)
                if found:
                    return found
        if isinstance(value, list):
            for nested in value:
                found = find_digit_code(nested, depth + 1)
                if found:
                    return found
        return None

    provider_code = find_digit_code(result)
    return {
        "status": "sent",
        "provider": "rapidapi",
        "provider_code": provider_code,
        "provider_response": result,
    }

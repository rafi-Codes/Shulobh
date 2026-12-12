import base64
import hashlib
import hmac
import json
import time
from typing import Annotated, cast

from fastapi import Header, HTTPException

from app.core.config import settings
from app.core.session_store import session_store


def create_demo_session(user_id: int, role: str) -> str:
    payload = json.dumps(
        {"user_id": user_id, "role": role, "exp": int(time.time()) + 86_400},
        separators=(",", ":"),
        sort_keys=True,
    ).encode()
    signature = hmac.new(settings.secret_key.encode(), payload, hashlib.sha256).digest()
    token = (
        base64.urlsafe_b64encode(payload).rstrip(b"=").decode()
        + "."
        + base64.urlsafe_b64encode(signature).rstrip(b"=").decode()
    )
    session_store.create(
        token,
        {"user_id": user_id, "role": role},
    )
    return token


def require_session(
    authorization: Annotated[str | None, Header()] = None,
) -> dict[str, object]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "UNAUTHENTICATED",
                "message": "Sign in required.",
                "details": {},
            },
        )
    token = authorization.removeprefix("Bearer ").strip()
    try:
        payload_text, signature_text = token.rsplit(".", 1)
        payload = base64.urlsafe_b64decode(
            payload_text + "=" * (-len(payload_text) % 4)
        )
        signature = base64.urlsafe_b64decode(
            signature_text + "=" * (-len(signature_text) % 4)
        )
        expected = hmac.new(
            settings.secret_key.encode(), payload, hashlib.sha256
        ).digest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError
        data = json.loads(payload)
        if int(data["exp"]) < int(time.time()):
            raise ValueError
        if session_store.get(token) is None:
            raise ValueError
        return cast(dict[str, object], data)
    except (ValueError, KeyError, json.JSONDecodeError):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "UNAUTHENTICATED",
                "message": "Invalid or expired session.",
                "details": {},
            },
        )

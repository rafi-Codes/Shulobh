import json
import time
from typing import Any, cast

from redis import Redis
from redis.exceptions import RedisError

from app.core.config import settings


class OtpStore:
    def __init__(self) -> None:
        self._memory: dict[str, dict[str, Any]] = {}
        self._redis: Redis | None = None
        try:
            redis = Redis.from_url(settings.redis_url, decode_responses=True)
            redis.ping()
            self._redis = redis
        except RedisError:
            if settings.environment == "production":
                raise RuntimeError("Redis is required for OTP and session storage.")

    def _key(self, phone: str) -> str:
        return f"shulobh:otp:{phone}"

    def send(self, phone: str, otp: str) -> None:
        record = {
            "otp": otp,
            "attempts": 0,
            "sent_at": int(time.time()),
        }
        if self._redis is not None:
            self._redis.set(
                self._key(phone),
                json.dumps(record),
                ex=settings.otp_ttl_seconds,
            )
            return
        self._memory[phone] = record

    def resend_wait_seconds(self, phone: str) -> int:
        record = self.get(phone)
        if record is None:
            return 0
        sent_at = int(record.get("sent_at", 0))
        elapsed = int(time.time()) - sent_at
        return max(0, settings.otp_resend_cooldown_seconds - elapsed)

    def get(self, phone: str) -> dict[str, Any] | None:
        if self._redis is not None:
            try:
                raw = cast(str | None, self._redis.get(self._key(phone)))
                return json.loads(raw) if raw else None
            except RedisError:
                if settings.environment == "production":
                    raise RuntimeError("OTP storage is unavailable.")
                return None
        record = self._memory.get(phone)
        if record is None:
            return None
        if int(time.time()) - int(record.get("sent_at", 0)) >= settings.otp_ttl_seconds:
            self._memory.pop(phone, None)
            return None
        return record

    def register_failure(self, phone: str) -> int:
        record = self.get(phone)
        if record is None:
            return 0
        attempts = int(record.get("attempts", 0)) + 1
        record["attempts"] = attempts
        if self._redis is not None:
            ttl = cast(int, self._redis.ttl(self._key(phone)))
            self._redis.set(
                self._key(phone),
                json.dumps(record),
                ex=max(ttl, 1),
            )
        else:
            self._memory[phone] = record
        return attempts

    def clear(self, phone: str) -> None:
        if self._redis is not None:
            self._redis.delete(self._key(phone))
        else:
            self._memory.pop(phone, None)


otp_store = OtpStore()

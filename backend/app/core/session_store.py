import json
from typing import Any, cast

from redis import Redis
from redis.exceptions import RedisError

from app.core.config import settings


class SessionStore:
    def __init__(self) -> None:
        self._memory: dict[str, dict[str, Any]] = {}
        self._redis: Redis | None = None
        try:
            redis = Redis.from_url(settings.redis_url, decode_responses=True)
            redis.ping()
            self._redis = redis
        except RedisError:
            if settings.environment == "production":
                raise RuntimeError("Redis is required for session storage.")

    def _key(self, token: str) -> str:
        return f"shulobh:session:{token}"

    def create(
        self,
        token: str,
        session: dict[str, Any],
        ttl_seconds: int = 86_400,
    ) -> None:
        if self._redis is not None:
            self._redis.set(self._key(token), json.dumps(session), ex=ttl_seconds)
        else:
            self._memory[token] = session

    def get(self, token: str) -> dict[str, Any] | None:
        if self._redis is not None:
            try:
                raw = cast(str | None, self._redis.get(self._key(token)))
                return json.loads(raw) if raw else None
            except RedisError:
                if settings.environment == "production":
                    raise RuntimeError("Session storage is unavailable.")
                return None
        return self._memory.get(token)

    def clear(self, token: str) -> None:
        if self._redis is not None:
            self._redis.delete(self._key(token))
        else:
            self._memory.pop(token, None)


session_store = SessionStore()

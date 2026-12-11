from dataclasses import dataclass
from typing import Any


@dataclass(slots=True)
class ApiErrorPayload:
    code: str
    message: str
    details: dict[str, Any]


class ShulobhError(Exception):
    def __init__(
        self, code: str, message: str, details: dict[str, Any] | None = None
    ) -> None:
        super().__init__(message)
        self.payload = ApiErrorPayload(code, message, details or {})


class NotFoundError(ShulobhError):
    pass


class PermissionDeniedError(ShulobhError):
    pass


class ValidationError(ShulobhError):
    pass


class InvalidTransitionError(ShulobhError):
    pass


class PaymentError(ShulobhError):
    pass

import bcrypt
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import create_demo_session, require_session
from app.core.errors import ValidationError
from app.db.models import User, UserRole
from app.db.session import get_db
from app.integrations.sms import generate_otp, send_sms
from app.modules.auth.schemas import (
    HouseholdSignupRequest,
    OtpSendRequest,
    OtpVerifyRequest,
    PasswordLoginRequest,
    SessionResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])

_otp_store: dict[str, dict[str, object]] = {}


@router.post("/otp/send", status_code=202)
async def send_otp(payload: OtpSendRequest) -> dict[str, str | None]:
    otp = "123456" if settings.sms_mode == "mock" else generate_otp()
    _otp_store[payload.phone] = {"otp": otp, "attempts": 0}
    send_sms(payload.phone, f"Your Shulobh verification code is {otp}.")
    return {
        "status": "sent",
        "demo_otp": otp if settings.sms_mode == "mock" else None,
    }


@router.post("/otp/verify", response_model=SessionResponse)
async def verify_otp(
    payload: OtpVerifyRequest, db: Session = Depends(get_db)
) -> SessionResponse:
    record = _otp_store.get(payload.phone)
    if record is None:
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    attempts = int(record["attempts"])
    if attempts >= 5:
        _otp_store.pop(payload.phone, None)
        raise ValidationError("OTP_ATTEMPTS_EXCEEDED", "Too many OTP attempts.", {})
    if str(record["otp"]) != payload.otp:
        record["attempts"] = attempts + 1
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone, name="Household member", role=UserRole.household
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    _otp_store.pop(payload.phone, None)
    return SessionResponse(
        access_token=create_demo_session(user.id, user.role.value),
        role=user.role.value,
        demo_otp=str(record["otp"]) if settings.sms_mode == "mock" else None,
    )


@router.post("/password/login", response_model=SessionResponse)
async def password_login(
    payload: PasswordLoginRequest,
    db: Session = Depends(get_db),
) -> SessionResponse:
    user = db.scalar(select(User).where(User.email == payload.email.strip().lower()))
    if user is None or user.password_hash is None:
        raise ValidationError(
            "INVALID_CREDENTIALS",
            "Email or password is incorrect.",
            {},
        )
    if not bcrypt.checkpw(payload.password.encode(), user.password_hash.encode()):
        raise ValidationError(
            "INVALID_CREDENTIALS",
            "Email or password is incorrect.",
            {},
        )
    return SessionResponse(
        access_token=create_demo_session(user.id, user.role.value),
        role=user.role.value,
        demo_otp=None,
    )


@router.post("/household/signup", response_model=SessionResponse)
async def household_signup(
    payload: HouseholdSignupRequest,
    db: Session = Depends(get_db),
) -> SessionResponse:
    record = _otp_store.get(payload.phone)
    if record is None or str(record["otp"]) != payload.otp:
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone,
            name=payload.name.strip(),
            role=UserRole.household,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    _otp_store.pop(payload.phone, None)
    return SessionResponse(
        access_token=create_demo_session(user.id, user.role.value),
        role=user.role.value,
        demo_otp=None,
    )


@router.get("/me")
async def me(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = db.get(User, int(session["user_id"]))
    if user is None:
        from app.core.errors import NotFoundError

        raise NotFoundError("USER_NOT_FOUND", "User not found.", {})
    return {
        "id": user.id,
        "name": user.name,
        "phone": user.phone,
        "email": user.email,
        "role": user.role.value,
    }


@router.post("/logout")
async def logout() -> dict[str, str]:
    return {"status": "logged_out"}

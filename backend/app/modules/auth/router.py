from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import create_demo_session
from app.core.errors import ValidationError
from app.db.models import User, UserRole
from app.db.session import get_db
from app.modules.auth.schemas import OtpSendRequest, OtpVerifyRequest, SessionResponse

router = APIRouter(prefix="/auth", tags=["auth"])

_otp_store: dict[str, str] = {}


@router.post("/otp/send", status_code=202)
async def send_otp(payload: OtpSendRequest) -> dict[str, str | None]:
    _otp_store[payload.phone] = "123456"
    return {"status": "sent", "demo_otp": "123456"}


@router.post("/otp/verify", response_model=SessionResponse)
async def verify_otp(
    payload: OtpVerifyRequest, db: Session = Depends(get_db)
) -> SessionResponse:
    if _otp_store.get(payload.phone) != payload.otp:
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(phone=payload.phone, name="Demo Household", role=UserRole.household)
        db.add(user)
        db.commit()
        db.refresh(user)
    _otp_store.pop(payload.phone, None)
    return SessionResponse(
        access_token=create_demo_session(user.id, user.role.value),
        role=user.role.value,
        demo_otp="123456",
    )


@router.post("/logout")
async def logout() -> dict[str, str]:
    return {"status": "logged_out"}

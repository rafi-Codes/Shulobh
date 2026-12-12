import bcrypt
from fastapi import APIRouter, Depends, Header
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import create_demo_session, require_session
from app.core.errors import ValidationError
from app.core.otp_store import otp_store
from app.core.session_store import session_store
from app.db.models import User, UserRole, Wholesaler
from app.db.session import get_db
from app.integrations.sms import generate_otp, send_sms
from app.modules.auth.schemas import (
    DeliverySignupRequest,
    HouseholdSignupRequest,
    OtpSendRequest,
    OtpVerifyRequest,
    PasswordLoginRequest,
    ProfileUpdateRequest,
    SessionResponse,
    WholesalerSignupRequest,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _verify_otp(phone: str, code: str) -> dict[str, object]:
    record = otp_store.get(phone)
    if record is None:
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    if int(record["attempts"]) >= settings.otp_max_attempts:
        otp_store.clear(phone)
        raise ValidationError("OTP_ATTEMPTS_EXCEEDED", "Too many OTP attempts.", {})
    if str(record["otp"]) != code:
        attempts = otp_store.register_failure(phone)
        if attempts >= settings.otp_max_attempts:
            otp_store.clear(phone)
            raise ValidationError("OTP_ATTEMPTS_EXCEEDED", "Too many OTP attempts.", {})
        raise ValidationError("INVALID_OTP", "The OTP is invalid or expired.", {})
    return record


@router.post("/otp/send", status_code=202)
async def send_otp(payload: OtpSendRequest) -> dict[str, str | None]:
    wait_seconds = otp_store.resend_wait_seconds(payload.phone)
    if wait_seconds > 0:
        raise ValidationError(
            "OTP_RESEND_COOLDOWN",
            f"Wait {wait_seconds} seconds before requesting another code.",
            {"retry_after_seconds": wait_seconds},
        )
    otp = "123456" if settings.sms_mode == "mock" else generate_otp()
    try:
        delivery = send_sms(payload.phone, f"Your Shulobh verification code is {otp}.")
        provider_code = delivery.get("provider_code")
        if settings.sms_mode == "rapidapi":
            if not isinstance(provider_code, str) or not (
                len(provider_code) == 6 and provider_code.isdigit()
            ):
                raise RuntimeError("The SMS provider did not return a usable code.")
            otp = provider_code
    except RuntimeError as error:
        raise ValidationError(
            "OTP_DELIVERY_FAILED",
            "The verification code could not be delivered.",
            {"provider": "rapidapi" if settings.sms_mode == "rapidapi" else "sms"},
        ) from error
    otp_store.send(payload.phone, otp)
    return {
        "status": "sent",
        "demo_otp": otp if settings.sms_mode == "mock" else None,
    }


@router.post("/otp/verify", response_model=SessionResponse)
async def verify_otp(
    payload: OtpVerifyRequest, db: Session = Depends(get_db)
) -> SessionResponse:
    record = _verify_otp(payload.phone, payload.otp)
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone, name="Household member", role=UserRole.household
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    if payload.role == "delivery_staff":
        user.role = UserRole.delivery_staff
        db.commit()
    elif payload.role == "micro_entrepreneur":
        user.role = UserRole.micro_entrepreneur
        db.commit()
    otp_store.clear(payload.phone)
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


@router.post("/wholesaler/signup", response_model=SessionResponse)
async def wholesaler_signup(
    payload: WholesalerSignupRequest,
    db: Session = Depends(get_db),
) -> SessionResponse:
    _verify_otp(payload.phone, payload.otp)
    email = payload.email.strip().lower()
    existing_email = db.scalar(select(User).where(User.email == email))
    if existing_email is not None:
        raise ValidationError(
            "EMAIL_ALREADY_USED",
            "This email address is already in use.",
            {},
        )
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone,
            email=email,
            name=payload.name.strip(),
            role=UserRole.wholesaler,
            area_id=payload.area_id,
            delivery_address=payload.address.strip(),
            map_x=payload.map_x,
            map_y=payload.map_y,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        db.add(
            Wholesaler(
                user_id=user.id,
                business_name=payload.business_name.strip(),
                verified=False,
            )
        )
    else:
        user.email = email
        user.name = payload.name.strip()
        user.role = UserRole.wholesaler
        user.area_id = payload.area_id
        user.delivery_address = payload.address.strip()
        user.map_x = payload.map_x
        user.map_y = payload.map_y
    db.commit()
    otp_store.clear(payload.phone)
    return SessionResponse(
        access_token=create_demo_session(user.id, user.role.value),
        role=user.role.value,
        demo_otp=None,
    )


@router.post("/delivery/signup", response_model=SessionResponse)
async def delivery_signup(
    payload: DeliverySignupRequest,
    db: Session = Depends(get_db),
) -> SessionResponse:
    _verify_otp(payload.phone, payload.otp)
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone,
            name=payload.name.strip(),
            role=UserRole.delivery_staff,
            area_id=payload.area_id,
            is_active=True,
        )
        db.add(user)
    else:
        user.name = payload.name.strip()
        user.role = UserRole.delivery_staff
        user.area_id = payload.area_id
    db.commit()
    db.refresh(user)
    otp_store.clear(payload.phone)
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
    _verify_otp(payload.phone, payload.otp)
    user = db.scalar(select(User).where(User.phone == payload.phone))
    if user is None:
        user = User(
            phone=payload.phone,
            name=payload.name.strip(),
            role=(
                UserRole.micro_entrepreneur
                if payload.role == "micro_entrepreneur"
                else UserRole.household
            ),
            area_id=payload.area_id,
            delivery_address=payload.delivery_address.strip(),
            map_x=payload.map_x,
            map_y=payload.map_y,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        user.name = payload.name.strip()
        user.role = (
            UserRole.micro_entrepreneur
            if payload.role == "micro_entrepreneur"
            else UserRole.household
        )
        user.area_id = payload.area_id
        user.delivery_address = payload.delivery_address.strip()
        user.map_x = payload.map_x
        user.map_y = payload.map_y
        db.commit()
    otp_store.clear(payload.phone)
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
    user = db.get(User, int(str(session["user_id"])))
    if user is None:
        from app.core.errors import NotFoundError

        raise NotFoundError("USER_NOT_FOUND", "User not found.", {})
    return {
        "id": user.id,
        "name": user.name,
        "phone": user.phone,
        "email": user.email,
        "role": user.role.value,
        "area_id": user.area_id,
        "delivery_address": user.delivery_address,
        "map_x": user.map_x,
        "map_y": user.map_y,
    }


@router.patch("/me")
async def update_me(
    payload: ProfileUpdateRequest,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = db.get(User, int(str(session["user_id"])))
    if user is None or not user.is_active:
        from app.core.errors import NotFoundError

        raise NotFoundError("USER_NOT_FOUND", "User not found.", {})
    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.email is not None:
        email = payload.email.strip().lower()
        existing = db.scalar(
            select(User).where(User.email == email, User.id != user.id)
        )
        if existing:
            raise ValidationError(
                "EMAIL_ALREADY_USED",
                "This email address is already in use.",
                {},
            )
        user.email = email or None
    if payload.area_id is not None:
        user.area_id = payload.area_id
    if payload.delivery_address is not None:
        address = payload.delivery_address.strip()
        user.delivery_address = address or None
    if payload.map_x is not None:
        user.map_x = payload.map_x
    if payload.map_y is not None:
        user.map_y = payload.map_y
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "name": user.name,
        "phone": user.phone,
        "email": user.email,
        "role": user.role.value,
        "area_id": user.area_id,
        "delivery_address": user.delivery_address,
        "map_x": user.map_x,
        "map_y": user.map_y,
    }


@router.post("/logout")
async def logout(
    authorization: str | None = Header(default=None),
) -> dict[str, str]:
    if authorization and authorization.startswith("Bearer "):
        session_store.clear(authorization.removeprefix("Bearer ").strip())
    return {"status": "logged_out"}

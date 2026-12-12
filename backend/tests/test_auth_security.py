import asyncio

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.core.config import Settings, settings
from app.core.errors import ValidationError
from app.core.otp_store import OtpStore
from app.core.session_store import SessionStore
from app.db.base import Base
from app.db.models import Area, User, UserRole
from app.integrations.sms import send_rapidapi_verify_sms
from app.modules.auth import router as auth_router
from app.modules.auth.router import (
    delivery_signup,
    household_signup,
    update_me,
    wholesaler_signup,
)
from app.modules.auth.schemas import (
    DeliverySignupRequest,
    HouseholdSignupRequest,
    OtpSendRequest,
    ProfileUpdateRequest,
    WholesalerSignupRequest,
)


def test_otp_store_expiry_and_attempts() -> None:
    settings.sms_mode = "mock"
    store = OtpStore()
    store.send("01700000001", "123456")

    assert store.resend_wait_seconds("01700000001") > 0
    assert store.get("01700000001")["otp"] == "123456"
    assert store.register_failure("01700000001") == 1
    assert store.register_failure("01700000001") == 2

    store.clear("01700000001")
    assert store.get("01700000001") is None


def test_unsupported_live_sms_mode_is_rejected() -> None:
    config = Settings(sms_mode="live", environment="development")

    with pytest.raises(ValueError, match="SMS_MODE must be mock or rapidapi"):
        config.validate_production()


def test_otp_store_expires_in_memory(monkeypatch) -> None:
    monkeypatch.setattr(settings, "otp_ttl_seconds", 10)
    store = OtpStore()
    store._redis = None
    now = 1_000
    monkeypatch.setattr("app.core.otp_store.time.time", lambda: now)

    store.send("01700000002", "123456")
    assert store.get("01700000002") is not None

    now += 11
    assert store.get("01700000002") is None


def test_send_otp_stores_code_only_after_delivery(monkeypatch) -> None:
    store = OtpStore()
    store._redis = None
    monkeypatch.setattr(auth_router, "otp_store", store)
    monkeypatch.setattr(settings, "sms_mode", "mock")

    def fail_delivery(_phone: str, _message: str) -> dict[str, object]:
        raise RuntimeError("provider unavailable")

    monkeypatch.setattr(auth_router, "send_sms", fail_delivery)

    with pytest.raises(ValidationError) as error:
        asyncio.run(auth_router.send_otp(OtpSendRequest(phone="01700000003")))

    assert error.value.payload.code == "OTP_DELIVERY_FAILED"
    assert store.get("01700000003") is None


def test_rapidapi_send_uses_provider_generated_otp(monkeypatch) -> None:
    store = OtpStore()
    store._redis = None
    monkeypatch.setattr(auth_router, "otp_store", store)
    monkeypatch.setattr(settings, "sms_mode", "rapidapi")
    monkeypatch.setattr(
        auth_router,
        "send_sms",
        lambda _phone, _message: {"provider_code": "654321"},
    )

    response = asyncio.run(
        auth_router.send_otp(OtpSendRequest(phone="01700000004"))
    )

    assert response == {"status": "sent", "demo_otp": None}
    assert store.get("01700000004")["otp"] == "654321"


def test_otp_verification_limits_failed_attempts(monkeypatch) -> None:
    from app.modules.auth.router import _verify_otp

    store = OtpStore()
    store._redis = None
    monkeypatch.setattr(auth_router, "otp_store", store)
    monkeypatch.setattr(settings, "otp_max_attempts", 2)
    store.send("01700000005", "123456")

    for _ in range(1):
        with pytest.raises(ValidationError) as error:
            _verify_otp("01700000005", "000000")
        assert error.value.payload.code == "INVALID_OTP"

    with pytest.raises(ValidationError) as error:
        _verify_otp("01700000005", "000000")
    assert error.value.payload.code == "OTP_ATTEMPTS_EXCEEDED"
    assert store.get("01700000005") is None


def test_session_store_create_get_and_clear() -> None:
    store = SessionStore()
    store.create("demo-token", {"user_id": 7, "role": "household"}, ttl_seconds=60)
    assert store.get("demo-token") == {"user_id": 7, "role": "household"}

    store.clear("demo-token")
    assert store.get("demo-token") is None


def test_household_signup_persists_address() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        area = Area(name="Mirpur 10", code="mirpur-10")
        db.add(area)
        db.commit()
        db.refresh(area)

        from app.core.otp_store import otp_store

        otp_store.send("01700000001", "123456")
        payload = HouseholdSignupRequest(
            phone="01700000001",
            otp="123456",
            name="Demo Household",
            area_id=area.id,
            delivery_address="House 12, Road 3",
            map_x=50,
            map_y=60,
        )
        response = asyncio.run(household_signup(payload, db))
        user = db.query(User).filter(User.phone == "01700000001").one()

        assert response.role == "household"
        assert user.name == "Demo Household"
        assert user.area_id == area.id
        assert user.delivery_address == "House 12, Road 3"
        assert user.map_x == 50
        assert user.map_y == 60


def test_wholesaler_and_delivery_signups_persist_roles() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        area = Area(name="Aftabnagar", code="aftabnagar")
        db.add(area)
        db.commit()
        db.refresh(area)

        from app.core.otp_store import otp_store

        otp_store.send("01700000021", "123456")
        wholesaler_response = asyncio.run(
            wholesaler_signup(
                WholesalerSignupRequest(
                    phone="01700000021",
                    otp="123456",
                    name="Supplier User",
                    email="supplier@example.com",
                    business_name="Demo Supplier",
                    shop_number="12",
                    address="Aftabnagar shop",
                    area_id=area.id,
                ),
                db,
            )
        )
        otp_store.send("01700000022", "123456")
        delivery_response = asyncio.run(
            delivery_signup(
                DeliverySignupRequest(
                    phone="01700000022",
                    otp="123456",
                    name="Delivery User",
                    area_id=area.id,
                ),
                db,
            )
        )

        assert wholesaler_response.role == "wholesaler"
        assert delivery_response.role == "delivery_staff"
        wholesaler = db.query(User).filter(
            User.phone == "01700000021"
        ).one()
        delivery = db.query(User).filter(
            User.phone == "01700000022"
        ).one()
        assert wholesaler.role.value == "wholesaler"
        assert delivery.role.value == "delivery_staff"


def test_profile_update_persists_address_and_email() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        area = Area(name="Rampura", code="rampura")
        user = User(
            phone="01700000011",
            name="Before",
            role=UserRole.household,
            is_active=True,
        )
        db.add_all([area, user])
        db.commit()
        db.refresh(area)
        db.refresh(user)

        result = asyncio.run(
            update_me(
                ProfileUpdateRequest(
                    name="After",
                    email="after@example.com",
                    area_id=area.id,
                    delivery_address="House 9",
                    map_x=25,
                    map_y=75,
                ),
                {"user_id": user.id, "role": "household"},
                db,
            )
        )
        db.refresh(user)

        assert result["email"] == "after@example.com"
        assert user.name == "After"
        assert user.area_id == area.id
        assert user.delivery_address == "House 9"


def test_rapidapi_otp_payload_normalizes_bangladesh_number(monkeypatch) -> None:
    monkeypatch.setattr(settings, "sms_mode", "rapidapi")
    monkeypatch.setattr(settings, "sms_provider_api_key", "test-token")
    monkeypatch.setattr(settings, "sms_provider_from", "sms-verify3.p.rapidapi.com")
    monkeypatch.setattr(
        settings,
        "rapidapi_sms_verify_send_path",
        "/send-numeric-verify",
    )

    captured: dict[str, object] = {}

    class FakeResponse:
        status_code = 200

        def json(self) -> dict[str, object]:
            return {"pin": "123456", "success": True}

    class FakeClient:
        def __init__(self, *args, **kwargs) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb) -> None:
            return None

        def post(self, url: str, json: dict[str, object], headers: dict[str, str]):
            captured["url"] = url
            captured["json"] = json
            captured["headers"] = headers
            return FakeResponse()

    monkeypatch.setattr("app.integrations.sms.httpx.Client", FakeClient)

    result = send_rapidapi_verify_sms("01700000001")

    assert result["provider_code"] == "123456"
    assert captured["json"]["target"] == "8801700000001"
    assert captured["headers"]["x-rapidapi-host"] == "sms-verify3.p.rapidapi.com"
    assert captured["headers"]["x-rapidapi-key"] == "test-token"

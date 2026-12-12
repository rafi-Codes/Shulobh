import asyncio
import uuid

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.models import User, UserRole
from app.modules.privacy.router import (
    confirm_delete,
    export_my_data,
    record_consent,
    request_delete,
)
from app.modules.privacy.schemas import ConsentRecordCreate


def test_consent_export_and_delete_request() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        user = User(
            phone="01700000001",
            name="Privacy User",
            role=UserRole.household,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        consent = asyncio.run(
            record_consent(
                ConsentRecordCreate(
                    subject_key=f"user:{user.id}-{uuid.uuid4()}",
                    purpose="account creation",
                    policy_version="draft",
                    accepted=True,
                ),
                db,
            )
        )
        assert consent["accepted"] is True

        exported = asyncio.run(export_my_data({"user_id": user.id}, db))
        assert exported["account"]["name"] == "Privacy User"
        assert len(exported["consents"]) == 1

        request = asyncio.run(request_delete({"user_id": user.id}, db))
        assert request["status"] == "pending"

        deleted = asyncio.run(confirm_delete({"user_id": user.id}, db))
        assert deleted["deleted"] is True

        db.refresh(user)
        assert user.is_active is False
        assert user.deleted_at is not None
        assert user.name == "[deleted]"
        assert user.phone is None
        assert user.delivery_address is None

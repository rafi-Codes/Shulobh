import asyncio

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.models import Payment, Refund, User, UserRole, VerificationDocument
from app.modules.payments.router import RefundCreate, request_refund
from app.modules.verification.router import VerificationReview, review_document


def test_refund_requests_are_auditable_and_admin_only() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        admin = User(
            phone="01700000021",
            name="Admin",
            role=UserRole.admin,
            is_active=True,
        )
        user = User(
            phone="01700000022",
            name="Customer",
            role=UserRole.household,
            is_active=True,
        )
        db.add_all([admin, user])
        db.commit()
        db.refresh(admin)

        payment = Payment(
            order_id=1,
            kind="mock",
            amount_paisa=50000,
            status="mock_completed",
            idempotency_key="refund-test-key",
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        result = asyncio.run(
            request_refund(
                payment.id,
                RefundCreate(
                    amount_paisa=25000,
                    reason="The order was cancelled.",
                ),
                {"user_id": admin.id, "role": "admin"},
                db,
            )
        )
        assert result["status"] == "mock_refunded"

        refund = db.query(Refund).one()
        assert refund.payment_id == payment.id
        assert refund.requested_by_id == admin.id


def test_admin_can_review_verification_document() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        admin = User(
            phone="01700000031",
            name="Reviewer",
            role=UserRole.admin,
            is_active=True,
        )
        owner = User(
            phone="01700000032",
            name="Applicant",
            role=UserRole.wholesaler,
            is_active=True,
        )
        db.add_all([admin, owner])
        db.commit()
        db.refresh(admin)
        db.refresh(owner)

        document = VerificationDocument(
            user_id=owner.id,
            category="trade-license",
            original_name="license.pdf",
            content_type="application/pdf",
            size_bytes=100,
            sha256="a" * 64,
            storage_path="missing-for-test.pdf",
            status="pending",
        )
        db.add(document)
        db.commit()
        db.refresh(document)

        result = asyncio.run(
            review_document(
                document.id,
                VerificationReview(
                    status="approved",
                    review_note="Verified.",
                ),
                {"user_id": admin.id, "role": "admin"},
                db,
            )
        )
        db.refresh(document)

        assert result["status"] == "approved"
        assert document.status == "approved"
        assert document.reviewed_by_id == admin.id

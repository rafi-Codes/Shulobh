from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import require_session
from app.core.errors import PaymentError, ValidationError
from app.db.models import Order, Payment, Refund, User
from app.db.session import get_db

router = APIRouter(tags=["payments"])


class PaymentCreate(BaseModel):
    amount_paisa: int = Field(gt=0)
    idempotency_key: str = Field(min_length=8, max_length=128)


class CodCreate(BaseModel):
    amount_paisa: int = Field(gt=0)
    idempotency_key: str = Field(min_length=8, max_length=128)


class RefundCreate(BaseModel):
    amount_paisa: int = Field(gt=0)
    reason: str = Field(min_length=5, max_length=500)


@router.post("/orders/{order_id}/pay")
async def mock_perishable_payment(
    order_id: int, payload: PaymentCreate, db: Session = Depends(get_db)
) -> dict[str, object]:
    if settings.payment_mode == "live":
        raise PaymentError(
            "LIVE_PAYMENT_PROVIDER_NOT_CONFIGURED",
            "Live payment processing is not configured.",
            {},
        )
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    existing = (
        db.query(Payment)
        .filter(Payment.idempotency_key == payload.idempotency_key)
        .first()
    )
    if existing:
        return {"id": existing.id, "status": existing.status, "idempotent": True}
    payment = Payment(
        order_id=order_id,
        kind="perishable_prepay",
        amount_paisa=payload.amount_paisa,
        status="mock_completed",
        idempotency_key=payload.idempotency_key,
    )
    order.paid_paisa += payload.amount_paisa
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return {"id": payment.id, "status": payment.status, "mock": True}


@router.post("/orders/{order_id}/cod")
async def record_cod(
    order_id: int, payload: CodCreate, db: Session = Depends(get_db)
) -> dict[str, object]:
    if settings.payment_mode == "live":
        raise PaymentError(
            "LIVE_PAYMENT_PROVIDER_NOT_CONFIGURED",
            "Live payment processing is not configured.",
            {},
        )
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    existing = (
        db.query(Payment)
        .filter(Payment.idempotency_key == payload.idempotency_key)
        .first()
    )
    if existing:
        return {"id": existing.id, "status": existing.status, "idempotent": True}
    payment = Payment(
        order_id=order_id,
        kind="cod",
        amount_paisa=payload.amount_paisa,
        status="collected",
        idempotency_key=payload.idempotency_key,
    )
    order.cod_paisa += payload.amount_paisa
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return {"id": payment.id, "status": payment.status, "mock": True}


@router.post("/payments/webhook/mock")
async def mock_payment_webhook(
    idempotency_key: str,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    if settings.payment_mode == "live":
        raise PaymentError(
            "LIVE_WEBHOOK_DISABLED",
            "The mock webhook is unavailable in live payment mode.",
            {},
        )
    payment = (
        db.query(Payment).filter(Payment.idempotency_key == idempotency_key).first()
    )
    if payment is None:
        raise ValidationError(
            "PAYMENT_NOT_FOUND", "The payment idempotency key was not found.", {}
        )
    if payment.status == "mock_completed":
        return {"id": payment.id, "status": payment.status, "idempotent": True}
    payment.status = "mock_completed"
    db.commit()
    return {"id": payment.id, "status": payment.status, "idempotent": False}


@router.post("/payments/{payment_id}/refund")
async def request_refund(
    payment_id: int,
    payload: RefundCreate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    requester = db.get(User, int(str(session["user_id"])))
    if requester is None or requester.role.value != "admin":
        from app.core.errors import PermissionDeniedError

        raise PermissionDeniedError(
            "REFUND_PERMISSION_DENIED",
            "Only administrators can request refunds.",
            {},
        )
    payment = db.get(Payment, payment_id)
    if payment is None:
        raise ValidationError(
            "PAYMENT_NOT_FOUND",
            "The payment was not found.",
            {},
        )
    if payload.amount_paisa > payment.amount_paisa:
        raise ValidationError(
            "REFUND_AMOUNT_EXCEEDS_PAYMENT",
            "The refund amount exceeds the captured payment.",
            {},
        )
    existing = db.query(Refund).filter(Refund.payment_id == payment_id).first()
    if existing:
        return {
            "id": existing.id,
            "status": existing.status,
            "idempotent": True,
        }
    if settings.payment_mode == "live":
        raise PaymentError(
            "LIVE_REFUND_PROVIDER_NOT_CONFIGURED",
            "Live refund processing is not configured.",
            {},
        )
    refund = Refund(
        payment_id=payment_id,
        amount_paisa=payload.amount_paisa,
        reason=payload.reason.strip(),
        status="mock_refunded",
        provider_reference=None,
        requested_by_id=requester.id,
    )
    db.add(refund)
    db.commit()
    db.refresh(refund)
    return {
        "id": refund.id,
        "status": refund.status,
        "mock": True,
        "idempotent": False,
    }

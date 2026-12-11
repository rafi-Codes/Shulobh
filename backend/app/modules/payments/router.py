from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.errors import ValidationError
from app.db.models import Order, Payment
from app.db.session import get_db

router = APIRouter(tags=["payments"])


class PaymentCreate(BaseModel):
    amount_paisa: int = Field(gt=0)
    idempotency_key: str = Field(min_length=8, max_length=128)


class CodCreate(BaseModel):
    amount_paisa: int = Field(gt=0)
    idempotency_key: str = Field(min_length=8, max_length=128)


@router.post("/orders/{order_id}/pay")
async def mock_perishable_payment(
    order_id: int, payload: PaymentCreate, db: Session = Depends(get_db)
) -> dict[str, object]:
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

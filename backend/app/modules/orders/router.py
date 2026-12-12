from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import require_session
from app.core.errors import PermissionDeniedError, ValidationError
from app.db.models import AuditEntry, Order, Pledge, User
from app.db.session import get_db
from app.modules.orders.schemas import (
    DeliveryConfirm,
    FailedDeliveryCreate,
    ProblemCreate,
)

router = APIRouter(tags=["orders"])


@router.post("/orders")
async def create_order(
    pledge_id: int,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    actor = db.get(User, int(str(session["user_id"])))
    pledge = db.get(Pledge, pledge_id)
    if actor is None:
        raise PermissionDeniedError("UNAUTHENTICATED", "Sign in required.", {})
    if pledge is not None and (
        actor.role.value not in {"admin"}
        and pledge.household_id != actor.id
    ):
        raise PermissionDeniedError(
            "ORDER_PERMISSION_DENIED",
            "You cannot create an order for this pledge.",
            {},
        )

    pledge = db.get(Pledge, pledge_id)
    if pledge is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "PLEDGE_NOT_FOUND", "Pledge not found.", {"pledge_id": pledge_id}
        )
    existing = db.query(Order).filter(Order.pledge_id == pledge_id).first()
    if existing:
        return {"id": existing.id, "status": existing.status.value, "idempotent": True}
    order = Order(
        pledge_id=pledge_id,
        delivery_code="4729",
        cod_paisa=165000,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return {"id": order.id, "status": order.status.value, "delivery_code": "4729"}


@router.get("/orders")
async def list_orders(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, list[object]]:
    actor = db.get(User, int(str(session["user_id"])))
    if actor is None:
        raise PermissionDeniedError("UNAUTHENTICATED", "Sign in required.", {})
    if actor.role.value == "admin":
        visible_orders = db.query(Order).all()
    elif actor.role.value == "delivery_staff":
        visible_orders = db.query(Order).all()
    else:
        visible_orders = (
            db.query(Order)
            .join(Pledge, Order.pledge_id == Pledge.id)
            .filter(Pledge.household_id == actor.id)
            .all()
        )
    return {
        "items": [
            {"id": order.id, "status": order.status.value, "attempts": order.attempts}
            for order in visible_orders
        ]
    }


@router.post("/orders/{order_id}/problem")
async def create_problem(
    order_id: int,
    payload: ProblemCreate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    db.add(
        AuditEntry(
            action="order_problem",
            details=f'{{"order_id":{order_id},"kind":"{payload.kind}"}}',
        )
    )
    db.commit()
    return {
        "order_id": order_id,
        "kind": payload.kind,
        "photo_attached": payload.photo_attached,
    }


@router.post("/orders/{order_id}/dispatch")
async def dispatch_order(
    order_id: int,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    actor = db.get(User, int(str(session["user_id"])))
    if actor is None or actor.role.value not in {"admin", "delivery_staff"}:
        raise PermissionDeniedError(
            "DELIVERY_PERMISSION_DENIED",
            "Only delivery staff or administrators can dispatch orders.",
            {},
        )
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    from app.db.models import CampaignStatus

    order.status = CampaignStatus.in_transit
    db.add(AuditEntry(action="order_dispatched", details=f'{{"order_id":{order_id}}}'))
    db.commit()
    return {"order_id": order_id, "status": "in_transit"}


@router.post("/deliveries/pickup")
async def confirm_pickup(
    order_ids: list[int],
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    actor = db.get(User, int(str(session["user_id"])))
    if actor is None or actor.role.value not in {"admin", "delivery_staff"}:
        raise PermissionDeniedError(
            "DELIVERY_PERMISSION_DENIED",
            "Only delivery staff or administrators can confirm pickup.",
            {},
        )
    if not order_ids:
        raise ValidationError("EMPTY_PICKUP", "At least one order is required.", {})
    for order_id in order_ids:
        order = db.get(Order, order_id)
        if order is None:
            from app.core.errors import NotFoundError

            raise NotFoundError(
                "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
            )
    db.add(
        AuditEntry(
            action="delivery_pickup_confirmed",
            details=f'{{"order_ids":[{",".join(map(str, order_ids))}]}}',
        )
    )
    db.commit()
    return {"order_ids": order_ids, "status": "pickup_confirmed"}


@router.post("/deliveries/{order_id}/failed")
async def record_failed_delivery(
    order_id: int,
    payload: FailedDeliveryCreate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    actor = db.get(User, int(str(session["user_id"])))
    if actor is None or actor.role.value not in {"admin", "delivery_staff"}:
        raise PermissionDeniedError(
            "DELIVERY_PERMISSION_DENIED",
            "Only delivery staff or administrators can record failed delivery.",
            {},
        )
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    if order.attempts >= settings.max_delivery_attempts:
        raise ValidationError(
            "DELIVERY_ATTEMPTS_EXHAUSTED",
            "The maximum failed attempts were reached.",
            {},
        )
    order.attempts += 1
    db.add(
        AuditEntry(
            action="delivery_failed",
            details=f'{{"order_id":{order_id},"attempt":{order.attempts}}}',
        )
    )
    db.commit()
    return {
        "order_id": order_id,
        "attempt": order.attempts,
        "maximum": settings.max_delivery_attempts,
    }


@router.post("/deliveries/{order_id}/confirm")
async def confirm_delivery(
    order_id: int,
    payload: DeliveryConfirm,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    actor = db.get(User, int(str(session["user_id"])))
    if actor is None or actor.role.value not in {"admin", "delivery_staff"}:
        raise PermissionDeniedError(
            "DELIVERY_PERMISSION_DENIED",
            "Only delivery staff or administrators can confirm delivery.",
            {},
        )
    order = db.get(Order, order_id)
    if order is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "ORDER_NOT_FOUND", "Order not found.", {"order_id": order_id}
        )
    if order.delivery_code != payload.delivery_code:
        raise ValidationError(
            "INVALID_DELIVERY_CODE", "The 4-digit delivery code is invalid.", {}
        )
    from app.db.models import CampaignStatus

    order.status = CampaignStatus.completed
    db.add(
        AuditEntry(
            action="delivery_confirmed",
            details=f'{{"order_id":{order_id},"quantity":{payload.delivered_quantity}}}',
        )
    )
    db.commit()
    return {
        "order_id": order_id,
        "status": "completed",
        "quantity": payload.delivered_quantity,
    }

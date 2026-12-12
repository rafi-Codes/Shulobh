from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import require_session
from app.db.models import ConsentRecord, Order, Pledge, PrivacyRequest, User
from app.db.session import get_db
from app.modules.privacy.schemas import ConsentRecordCreate

router = APIRouter(prefix="/privacy", tags=["privacy"])


@router.post("/consents")
async def record_consent(
    payload: ConsentRecordCreate,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    record = ConsentRecord(
        subject_key=payload.subject_key,
        purpose=payload.purpose,
        policy_version=payload.policy_version,
        accepted=payload.accepted,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "id": record.id,
        "purpose": record.purpose,
        "policy_version": record.policy_version,
        "accepted": record.accepted,
        "created_at": record.created_at.isoformat(),
    }


@router.get("/consents")
async def list_my_consents(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, list[object]]:
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    subject_key = f"user:{user_id}"
    records = db.scalars(
        select(ConsentRecord)
        .where(ConsentRecord.subject_key == subject_key)
        .order_by(ConsentRecord.created_at.desc())
    ).all()
    if user is not None and user.email:
        subject_key = f"email:{user.email}"
        records += db.scalars(
            select(ConsentRecord).where(ConsentRecord.subject_key == subject_key)
        ).all()
    return {
        "consents": [
            {
                "purpose": record.purpose,
                "policy_version": record.policy_version,
                "accepted": record.accepted,
                "created_at": record.created_at.isoformat(),
            }
            for record in records
        ]
    }


@router.post("/export")
async def request_export(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user_id = int(str(session["user_id"]))
    request = PrivacyRequest(
        user_id=user_id,
        subject_key=f"user:{user_id}",
        request_type="export",
        status="pending",
    )
    db.add(request)
    db.commit()
    db.refresh(request)
    return {"id": request.id, "request_type": "export", "status": "pending"}


@router.get("/export")
async def export_my_data(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    if user is None:
        return {"account": None, "consents": [], "orders": []}
    consents = db.scalars(
        select(ConsentRecord)
        .where(
            ConsentRecord.subject_key.startswith(f"user:{user_id}")
            | (ConsentRecord.subject_key == f"email:{user.email}")
        )
        .order_by(ConsentRecord.created_at.desc())
    ).all()
    pledges = db.scalars(select(Pledge).where(Pledge.household_id == user_id)).all()
    order_ids = [pledge.id for pledge in pledges]
    orders = (
        db.scalars(
            select(Order)
            .join(Pledge, Order.pledge_id == Pledge.id)
            .where(Pledge.household_id == user_id)
        ).all()
        if order_ids
        else []
    )
    return {
        "account": {
            "id": user.id,
            "name": user.name,
            "phone": user.phone,
            "email": user.email,
            "role": user.role.value,
            "area_id": user.area_id,
            "delivery_address": user.delivery_address,
            "deletion_requested_at": (
                user.deletion_requested_at.isoformat()
                if user.deletion_requested_at
                else None
            ),
        },
        "consents": [
            {
                "purpose": item.purpose,
                "policy_version": item.policy_version,
                "accepted": item.accepted,
                "created_at": item.created_at.isoformat(),
            }
            for item in consents
        ],
        "orders": [
            {
                "id": order.id,
                "status": order.status.value,
                "delivery_code": order.delivery_code,
                "cod_paisa": order.cod_paisa,
                "paid_paisa": order.paid_paisa,
                "attempts": order.attempts,
            }
            for order in orders
        ],
    }


@router.post("/delete")
async def request_delete(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    if user is None:
        return {"id": None, "request_type": "delete", "status": "completed"}
    request = PrivacyRequest(
        user_id=user_id,
        subject_key=f"user:{user_id}",
        request_type="delete",
        status="pending",
    )
    user.deletion_requested_at = datetime.now(UTC)
    db.add(request)
    db.commit()
    db.refresh(request)
    return {"id": request.id, "request_type": "delete", "status": "pending"}


@router.post("/delete/confirm")
async def confirm_delete(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    if user is None:
        return {"status": "completed", "deleted": False}
    user.name = "[deleted]"
    user.phone = None
    user.email = None
    user.delivery_address = None
    user.area_id = None
    user.map_x = None
    user.map_y = None
    user.is_active = False
    user.deleted_at = datetime.now(UTC)
    db.add(user)
    db.query(PrivacyRequest).filter(
        PrivacyRequest.user_id == user_id,
        PrivacyRequest.request_type == "delete",
    ).update(
        {
            "status": "completed",
            "completed_at": datetime.now(UTC),
        }
    )
    db.commit()
    return {"status": "completed", "deleted": True}

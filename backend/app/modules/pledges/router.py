from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import require_session
from app.core.errors import PermissionDeniedError, ValidationError
from app.db.models import Campaign, Pledge, User
from app.db.session import get_db
from app.modules.pledges.service import enforce_household_cap, pledge_status

router = APIRouter(tags=["pledges"])


class PledgeCreate(BaseModel):
    quantity: int = Field(gt=0)
    idempotency_key: str = Field(min_length=8, max_length=128)


class PledgeUpdate(BaseModel):
    quantity: int = Field(gt=0)


@router.post("/campaigns/{campaign_id}/pledges")
async def create_pledge(
    campaign_id: int,
    payload: PledgeCreate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = db.get(User, int(str(session["user_id"])))
    if user is None or not user.is_active:
        raise PermissionDeniedError(
            "ACCOUNT_INACTIVE", "This account is unavailable.", {}
        )
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    existing = db.scalar(
        select(Pledge).where(Pledge.idempotency_key == payload.idempotency_key)
    )
    if existing is not None:
        return {
            "id": existing.id,
            "status": existing.status,
            "rank": existing.rank,
            "idempotent": True,
        }

    existing_confirmed = (
        db.query(Pledge)
        .filter(
            Pledge.campaign_id == campaign_id,
            Pledge.status == "confirmed",
        )
        .with_entities(Pledge.quantity)
        .all()
    )
    confirmed_units = sum(row[0] for row in existing_confirmed)
    existing_waitlist = (
        db.query(Pledge)
        .filter(
            Pledge.campaign_id == campaign_id,
            Pledge.status == "waitlisted",
        )
        .count()
    )
    result = pledge_status(
        confirmed_units,
        campaign.moq,
        payload.quantity,
        campaign.waitlisted_units,
        existing_waitlist,
    )
    if not enforce_household_cap(
        "household" if campaign.pool == "household" else "b2b", payload.quantity, 0
    ):
        raise ValidationError(
            "PLEDGE_CAP_EXCEEDED", "The household unit cap is exceeded.", {}
        )
    pledge = Pledge(
        campaign_id=campaign.id,
        household_id=user.id,
        quantity=payload.quantity,
        status=result.state,
        rank=result.rank,
        idempotency_key=payload.idempotency_key,
    )
    db.add(pledge)
    campaign.confirmed_units += result.confirmed_units
    campaign.waitlisted_units += result.waitlisted_units
    db.commit()
    db.refresh(pledge)
    return {
        "id": pledge.id,
        "status": pledge.status,
        "confirmed_units": result.confirmed_units,
        "waitlisted_units": result.waitlisted_units,
        "rank": pledge.rank,
    }


@router.patch("/pledges/{pledge_id}")
async def update_pledge(
    pledge_id: int,
    payload: PledgeUpdate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    pledge = db.get(Pledge, pledge_id)
    if pledge is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "PLEDGE_NOT_FOUND", "Pledge not found.", {"pledge_id": pledge_id}
        )
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    if pledge.household_id != user_id and (
        user is None or user.role.value != "admin"
    ):
        raise PermissionDeniedError(
            "PLEDGE_PERMISSION_DENIED",
            "You cannot modify this pledge.",
            {},
        )
    pledge.quantity = payload.quantity
    db.commit()
    return {"id": pledge.id, "quantity": pledge.quantity, "status": pledge.status}


@router.delete("/pledges/{pledge_id}")
async def delete_pledge(
    pledge_id: int,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    pledge = db.get(Pledge, pledge_id)
    if pledge is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "PLEDGE_NOT_FOUND", "Pledge not found.", {"pledge_id": pledge_id}
        )
    user_id = int(str(session["user_id"]))
    user = db.get(User, user_id)
    if pledge.household_id != user_id and (
        user is None or user.role.value != "admin"
    ):
        raise PermissionDeniedError(
            "PLEDGE_PERMISSION_DENIED",
            "You cannot cancel this pledge.",
            {},
        )
    db.delete(pledge)
    db.commit()
    return {"status": "cancelled"}

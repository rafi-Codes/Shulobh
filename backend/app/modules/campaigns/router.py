from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import require_session
from app.core.errors import PermissionDeniedError
from app.db.models import Area, AuditEntry, Campaign, Product, User
from app.db.session import get_db
from app.modules.campaigns.schemas import CampaignCreate, CampaignTransition
from app.modules.campaigns.service import validate_campaign_transition
from app.modules.fees.service import calculate_order_cost

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


@router.get("")
async def list_campaigns(
    area: int | None = None, pool: str | None = None, db: Session = Depends(get_db)
) -> dict[str, list[object]]:
    query = db.query(Campaign)
    if area is not None:
        query = query.filter(Campaign.area_id == area)
    if pool is not None:
        query = query.filter(Campaign.pool == pool)
    items = []
    for item in query.all():
        area = db.get(Area, item.area_id)
        product = db.get(Product, item.product_id)
        items.append(
            {
                "id": item.id,
                "area_id": item.area_id,
                "area_name": area.name if area else None,
                "product_id": item.product_id,
                "product_name": product.name if product else None,
                "brand": product.brand if product else None,
                "pack_size": product.pack_size if product else None,
                "pool": item.pool,
                "status": item.status.value,
                "moq": item.moq,
                "confirmed_units": item.confirmed_units,
                "waitlisted_units": item.waitlisted_units,
                "ceiling_price_paisa": item.ceiling_price_paisa,
                "final_price_paisa": item.final_price_paisa,
                "pledge_deadline": item.pledge_deadline.isoformat(),
            }
        )
    return {"items": items}


@router.get("/{campaign_id}")
async def get_campaign(
    campaign_id: int, db: Session = Depends(get_db)
) -> dict[str, object]:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    return {
        "id": campaign.id,
        "area_id": campaign.area_id,
        "product_id": campaign.product_id,
        "pool": campaign.pool,
        "status": campaign.status.value,
        "moq": campaign.moq,
        "confirmed_units": campaign.confirmed_units,
        "waitlisted_units": campaign.waitlisted_units,
        "ceiling_price_paisa": campaign.ceiling_price_paisa,
        "final_price_paisa": campaign.final_price_paisa,
        "delivery_cost_paisa": campaign.delivery_cost_paisa,
    }


@router.post("", status_code=201)
async def create_campaign(
    payload: CampaignCreate,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = db.get(User, int(str(session["user_id"])))
    if user is None or user.role.value != "admin":
        raise PermissionDeniedError(
            "CAMPAIGN_PERMISSION_DENIED",
            "Only administrators can create campaigns.",
            {},
        )
    campaign = Campaign(
        area_id=payload.area_id,
        product_id=payload.product_id,
        pool=payload.pool,
        moq=payload.moq,
        ceiling_price_paisa=payload.ceiling_price_paisa,
        delivery_cost_paisa=payload.delivery_cost_paisa,
        pledge_deadline=payload.pledge_deadline,
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    db.add(
        AuditEntry(
            campaign_id=campaign.id,
            action="campaign_created",
            details='{"source":"api"}',
        )
    )
    db.commit()
    return {"id": campaign.id, "status": campaign.status.value}


@router.post("/{campaign_id}/transition")
async def transition_campaign(
    campaign_id: int,
    payload: CampaignTransition,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = db.get(User, int(str(session["user_id"])))
    if user is None or user.role.value != "admin":
        raise PermissionDeniedError(
            "CAMPAIGN_PERMISSION_DENIED",
            "Only administrators can transition campaigns.",
            {},
        )
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    current = campaign.status.value
    validate_campaign_transition(current, payload.to_status)
    from app.db.models import CampaignStatus

    campaign.status = CampaignStatus(payload.to_status)
    db.add(
        AuditEntry(
            campaign_id=campaign.id,
            action="campaign_transition",
            details=f'{{"from":"{current}","to":"{payload.to_status}","reason":"{payload.reason}"}}',
        )
    )
    db.commit()
    return {"id": campaign.id, "status": campaign.status.value}


@router.post("/{campaign_id}/quote-preview")
async def quote_preview(
    campaign_id: int,
    quantity: int,
    delivery_share_paisa: int = 0,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    if quantity < 1:
        from app.core.errors import ValidationError

        raise ValidationError("INVALID_QUANTITY", "Quantity must be positive.", {})
    price = campaign.final_price_paisa or campaign.ceiling_price_paisa
    cost = calculate_order_cost(
        price, quantity, delivery_share_paisa, settings.platform_fee_paisa
    )
    return {"campaign_id": campaign_id, "price_paisa": price, **cost}

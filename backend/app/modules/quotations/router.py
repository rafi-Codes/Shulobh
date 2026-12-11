from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.errors import ValidationError
from app.db.models import Campaign, CampaignStatus, Quotation, Wholesaler
from app.db.session import get_db
from app.modules.quotations.schemas import QuotationCreate
from app.modules.quotations.service import score_and_rank

router = APIRouter(tags=["quotations"])


@router.post("/campaigns/{campaign_id}/quotations")
async def submit_quotation(
    campaign_id: int,
    payload: QuotationCreate,
    wholesaler_id: int = 1,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    if campaign.status != CampaignStatus.bidding:
        raise ValidationError("BIDDING_CLOSED", "The bidding window is not open.", {})
    if payload.unit_price_paisa > campaign.ceiling_price_paisa:
        raise ValidationError(
            "BID_ABOVE_CEILING", "The bid exceeds the Max Ceiling Price.", {}
        )
    wholesaler = db.get(Wholesaler, wholesaler_id)
    if wholesaler is None or not wholesaler.verified:
        raise ValidationError(
            "WHOLESALER_NOT_VERIFIED", "Only verified wholesalers may bid.", {}
        )
    quotation = Quotation(
        campaign_id=campaign_id,
        wholesaler_id=wholesaler_id,
        unit_price_paisa=payload.unit_price_paisa,
        stock_expiry=payload.stock_expiry,
        pickup_start=payload.pickup_start,
        pickup_end=payload.pickup_end,
    )
    db.add(quotation)
    db.commit()
    db.refresh(quotation)
    return {"id": quotation.id, "status": "sealed"}


@router.post("/campaigns/{campaign_id}/award")
async def award_campaign(
    campaign_id: int, db: Session = Depends(get_db)
) -> dict[str, object]:
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "CAMPAIGN_NOT_FOUND", "Campaign not found.", {"campaign_id": campaign_id}
        )
    quotations = db.query(Quotation).filter(Quotation.campaign_id == campaign_id).all()
    if not quotations:
        raise ValidationError("NO_QUOTES", "No sealed bids are available.", {})
    bid_inputs = []
    for quotation in quotations:
        wholesaler = db.get(Wholesaler, quotation.wholesaler_id)
        reliability = float(wholesaler.reliability_score) if wholesaler else 0
        bid_inputs.append(
            (
                quotation.id,
                quotation.unit_price_paisa,
                reliability,
                float(quotation.distance_km),
            )
        )
    ranked = score_and_rank(bid_inputs)
    winner = ranked[0]
    winning_quote = db.get(Quotation, winner.bid_id)
    if winning_quote is None:
        raise ValidationError(
            "AWARD_FAILED", "The winning bid could not be resolved.", {}
        )
    campaign.final_price_paisa = winning_quote.unit_price_paisa
    campaign.status = CampaignStatus.awarded
    db.add(campaign)
    db.commit()
    return {
        "winning_quotation_id": winning_quote.id,
        "final_price_paisa": winning_quote.unit_price_paisa,
        "ranked_count": len(ranked),
    }


@router.get("/quotations/{quotation_id}/rank")
async def quotation_rank(
    quotation_id: int, db: Session = Depends(get_db)
) -> dict[str, object]:
    quotation = db.get(Quotation, quotation_id)
    if quotation is None:
        from app.core.errors import NotFoundError

        raise NotFoundError(
            "QUOTATION_NOT_FOUND",
            "Quotation not found.",
            {"quotation_id": quotation_id},
        )
    quotations = (
        db.query(Quotation).filter(Quotation.campaign_id == quotation.campaign_id).all()
    )
    bid_inputs = []
    for candidate in quotations:
        wholesaler = db.get(Wholesaler, candidate.wholesaler_id)
        reliability = float(wholesaler.reliability_score) if wholesaler else 0
        bid_inputs.append(
            (
                candidate.id,
                candidate.unit_price_paisa,
                reliability,
                float(candidate.distance_km),
            )
        )
    ranked = score_and_rank(bid_inputs)
    own = next((item for item in ranked if item.bid_id == quotation_id), None)
    if own is None:
        raise ValidationError("RANK_NOT_AVAILABLE", "Rank is not available.", {})
    return {"rank": own.rank, "total": len(ranked), "rival_prices_hidden": True}

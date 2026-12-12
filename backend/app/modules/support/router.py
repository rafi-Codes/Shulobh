from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.models import SupportTicket
from app.db.session import get_db
from app.modules.support.schemas import SupportRatingCreate, SupportTicketCreate

router = APIRouter(prefix="/support", tags=["support"])


@router.post("/tickets")
async def create_support_ticket(
    payload: SupportTicketCreate,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    ticket = SupportTicket(
        subject_key=payload.subject_key,
        category=payload.category,
        message=payload.message.strip(),
        status="open",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {
        "id": ticket.id,
        "category": ticket.category,
        "status": ticket.status,
    }


@router.post("/ratings")
async def create_support_rating(
    payload: SupportRatingCreate,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    ticket = SupportTicket(
        subject_key=payload.subject_key,
        category="rating",
        message="Support experience rating",
        rating=payload.rating,
        status="rated",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {
        "id": ticket.id,
        "rating": ticket.rating,
        "status": ticket.status,
    }

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.models import Area
from app.db.session import get_db

router = APIRouter(prefix="/areas", tags=["areas"])


@router.get("")
async def list_areas(db: Session = Depends(get_db)) -> dict[str, list[object]]:
    return {
        "items": [
            {"id": area.id, "name": area.name, "code": area.code}
            for area in db.query(Area).all()
        ]
    }

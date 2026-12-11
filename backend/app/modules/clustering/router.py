from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/clustering", tags=["clustering"])


class CoarseCellRequest(BaseModel):
    grid_x: int = Field(ge=0)
    grid_y: int = Field(ge=0)
    pledge_count: int = Field(ge=0)


@router.post("/suggestions")
async def coarse_cell_suggestion(payload: CoarseCellRequest) -> dict[str, object]:
    threshold = payload.pledge_count >= 15
    return {
        "grid_x": payload.grid_x,
        "grid_y": payload.grid_y,
        "pledge_count": payload.pledge_count,
        "suggest_campaign": threshold,
        "suggestions_only": True,
    }

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.modules.forecasting.service import moving_average

router = APIRouter(prefix="/forecasting", tags=["forecasting"])


class ForecastRequest(BaseModel):
    history: list[int] = Field(min_length=1)
    horizon: int = Field(default=4, ge=1, le=12)


@router.post("")
async def create_forecast(payload: ForecastRequest) -> dict[str, object]:
    return {
        "items": moving_average(payload.history, payload.horizon),
        "suggestions_only": True,
    }

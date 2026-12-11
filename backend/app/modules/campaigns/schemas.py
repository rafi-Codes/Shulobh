from datetime import datetime

from pydantic import BaseModel, Field


class CampaignCreate(BaseModel):
    area_id: int = Field(gt=0)
    product_id: int = Field(gt=0)
    pool: str = Field(pattern=r"^(household|b2b)$")
    moq: int = Field(gt=0)
    ceiling_price_paisa: int = Field(gt=0)
    delivery_cost_paisa: int = Field(ge=0)
    pledge_deadline: datetime


class CampaignTransition(BaseModel):
    to_status: str
    reason: str = Field(min_length=1, max_length=500)

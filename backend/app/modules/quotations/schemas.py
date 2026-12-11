from pydantic import BaseModel, Field


class QuotationCreate(BaseModel):
    unit_price_paisa: int = Field(gt=0)
    stock_expiry: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    pickup_start: str = Field(min_length=4, max_length=16)
    pickup_end: str = Field(min_length=4, max_length=16)

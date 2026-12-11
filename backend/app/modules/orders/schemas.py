from pydantic import BaseModel, Field


class ProblemCreate(BaseModel):
    kind: str = Field(pattern=r"^(broken_seal|expired|wrong_sku|short_quantity|other)$")
    description: str = Field(max_length=500)
    photo_attached: bool = False


class FailedDeliveryCreate(BaseModel):
    reason: str = Field(min_length=1, max_length=500)


class DeliveryConfirm(BaseModel):
    delivery_code: str = Field(pattern=r"^[0-9]{4}$")
    delivered_quantity: int = Field(gt=0)

from pydantic import BaseModel, Field


class SupportTicketCreate(BaseModel):
    subject_key: str = Field(min_length=16, max_length=128)
    category: str = Field(default="general", min_length=3, max_length=32)
    message: str = Field(min_length=1, max_length=2000)


class SupportRatingCreate(BaseModel):
    subject_key: str = Field(min_length=16, max_length=128)
    rating: int = Field(ge=1, le=5)

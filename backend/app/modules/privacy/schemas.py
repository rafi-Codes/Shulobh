from pydantic import BaseModel, Field


class ConsentRecordCreate(BaseModel):
    subject_key: str = Field(min_length=16, max_length=128)
    purpose: str = Field(min_length=3, max_length=255)
    policy_version: str = Field(default="draft", min_length=1, max_length=64)
    accepted: bool = True


class PrivacyRequestCreate(BaseModel):
    subject_key: str | None = Field(default=None, min_length=16, max_length=128)

from pydantic import BaseModel, Field


class OtpSendRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")


class OtpVerifyRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")


class SessionResponse(BaseModel):
    access_token: str
    role: str
    demo_otp: str | None = None

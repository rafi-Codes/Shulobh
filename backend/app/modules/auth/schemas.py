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


class PasswordLoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class HouseholdSignupRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    name: str = Field(min_length=2, max_length=255)
    area_id: int = Field(gt=0)
    delivery_address: str = Field(min_length=5, max_length=500)

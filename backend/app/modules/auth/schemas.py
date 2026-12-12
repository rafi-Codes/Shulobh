from pydantic import BaseModel, Field


class OtpSendRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")


class OtpVerifyRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    role: str | None = Field(
        default=None,
        pattern=r"^(household|micro_entrepreneur|delivery_staff)$",
    )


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
    map_x: int | None = Field(default=None, ge=0, le=100)
    map_y: int | None = Field(default=None, ge=0, le=100)
    role: str = Field(default="household", pattern=r"^(household|micro_entrepreneur)$")


class ProfileUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=255)
    email: str | None = Field(default=None, max_length=255)
    area_id: int | None = Field(default=None, gt=0)
    delivery_address: str | None = Field(default=None, max_length=500)
    map_x: int | None = Field(default=None, ge=0, le=100)
    map_y: int | None = Field(default=None, ge=0, le=100)


class WholesalerSignupRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    name: str = Field(min_length=2, max_length=255)
    email: str = Field(min_length=3, max_length=255)
    business_name: str = Field(min_length=2, max_length=255)
    shop_number: str = Field(min_length=1, max_length=255)
    address: str = Field(min_length=5, max_length=500)
    area_id: int = Field(gt=0)
    map_x: int | None = Field(default=None, ge=0, le=100)
    map_y: int | None = Field(default=None, ge=0, le=100)


class DeliverySignupRequest(BaseModel):
    phone: str = Field(min_length=11, max_length=16, pattern=r"^\+?[0-9]{11,15}$")
    otp: str = Field(min_length=6, max_length=6, pattern=r"^[0-9]{6}$")
    name: str = Field(min_length=2, max_length=255)
    area_id: int = Field(gt=0)

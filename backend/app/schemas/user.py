from pydantic import BaseModel, ConfigDict, Field, EmailStr
from backend.app.enums.enums import Role


class BaseUser(BaseModel):
    model_config = ConfigDict(from_attributes=True, extra="ignore")


class UserResponse(BaseUser):
    id: int
    full_name: str
    email: EmailStr
    role: Role
    active: bool


class UserCreate(BaseUser):
    full_name: str = Field(..., min_length=2, max_length=255)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseUser):
    email: EmailStr
    password: str


class CurrentUser(BaseUser):
    id: int
    full_name: str
    email: EmailStr
    role: Role
    active: bool


class UserRoleUpdate(BaseModel):
    role: Role


class UserActiveUpdate(BaseModel):
    active: bool

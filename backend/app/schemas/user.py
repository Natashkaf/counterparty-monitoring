from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, EmailStr
from backend.app.enums.enums import Role

# Пользователь для ответа в FastApi
class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int = Field(..., ge=1)
    username: str = Field(..., max_length=30)
    email: EmailStr = Field(..., max_length=120)
    role: Role
    is_active: bool
    created_at: datetime


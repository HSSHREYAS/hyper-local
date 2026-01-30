from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime


class UserBase(BaseModel):
    name: str
    email: EmailStr
    location: dict  # {"type": "Point", "coordinates": [longitude, latitude]}
    skills_offered: List[str] = []
    skills_requested: List[str] = []


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[dict] = None
    skills_offered: Optional[List[str]] = None
    skills_requested: Optional[List[str]] = None


class UserResponse(UserBase):
    id: str
    trust_score: float = 0.0
    total_exchanges: int = 0
    completion_rate: float = 0.0
    created_at: datetime
    is_active: bool = True

    class Config:
        from_attributes = True


class UserInDB(UserBase):
    hashed_password: str
    trust_score: float = 0.0
    total_exchanges: int = 0
    successful_exchanges: int = 0
    completion_rate: float = 0.0
    created_at: datetime
    is_active: bool = True
    is_admin: bool = False

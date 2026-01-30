from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class SkillBase(BaseModel):
    title: str
    description: str
    category: str
    tags: List[str] = []
    availability: str  # e.g., "Weekends", "Evenings", "Flexible"


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    availability: Optional[str] = None
    is_active: Optional[bool] = None


class SkillResponse(SkillBase):
    id: str
    user_id: str
    user_name: str
    user_trust_score: float
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

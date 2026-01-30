from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class FeedbackBase(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class FeedbackCreate(FeedbackBase):
    request_id: str


class FeedbackResponse(FeedbackBase):
    id: str
    user_id: str
    user_name: str
    request_id: str
    reviewer_id: str
    reviewer_name: str
    created_at: datetime

    class Config:
        from_attributes = True

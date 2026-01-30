from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


class RequestStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    REJECTED = "rejected"


class ExchangeRequestBase(BaseModel):
    skill_id: str
    message: Optional[str] = None


class ExchangeRequestCreate(ExchangeRequestBase):
    pass


class ExchangeRequestResponse(ExchangeRequestBase):
    id: str
    requester_id: str
    requester_name: str
    provider_id: str
    provider_name: str
    skill_title: str
    status: RequestStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

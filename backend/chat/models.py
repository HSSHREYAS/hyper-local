from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageBase(BaseModel):
    content: str


class MessageCreate(MessageBase):
    pass


class MessageResponse(MessageBase):
    id: str
    request_id: str
    sender_id: str
    sender_name: str
    receiver_id: str
    created_at: datetime

    class Config:
        from_attributes = True

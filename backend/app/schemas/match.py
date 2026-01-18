from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


class MatchStatus(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class MatchCreate(BaseModel):
    receiver_id: int
    vacancy_id: Optional[int] = None
    resume_id: Optional[int] = None


class MatchAction(BaseModel):
    action: MatchStatus


class MatchResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    vacancy_id: Optional[int] = None
    resume_id: Optional[int] = None
    status: MatchStatus
    sender_type: str
    compatibility_score: Optional[float] = None
    ai_analysis: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

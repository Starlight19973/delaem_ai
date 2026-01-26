from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    content: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    id: int
    match_id: int
    messages: List[MessageResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Информация о собеседнике для списка диалогов
class ParticipantInfo(BaseModel):
    id: int
    first_name: str
    last_name: str
    avatar_url: Optional[str] = None
    company_name: Optional[str] = None  # для работодателей

    class Config:
        from_attributes = True


# Расширенный ответ для списка диалогов
class ConversationListResponse(BaseModel):
    id: int
    match_id: int
    participant: ParticipantInfo
    last_message: Optional[MessageResponse] = None
    unread_count: int = 0
    updated_at: datetime

    class Config:
        from_attributes = True


# Расширенный ответ для конкретного диалога
class ConversationDetailResponse(BaseModel):
    id: int
    match_id: int
    participant: ParticipantInfo
    messages: List[MessageResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

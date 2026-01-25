from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func
from sqlalchemy.orm import selectinload
from typing import List, Dict
import json
from ....core.database import get_db, async_session_maker
from ....core.security import decode_token
from ....models.user import User
from ....models.match import Match, MatchStatus
from ....models.message import Message, Conversation
from ....schemas.message import (
    MessageCreate, MessageResponse, ConversationResponse,
    ConversationListResponse, ConversationDetailResponse, ParticipantInfo
)
from ...deps import get_current_user

router = APIRouter(prefix="/messages", tags=["Messages"])


# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: int):
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: int):
        if user_id in self.active_connections:
            await self.active_connections[user_id].send_json(message)


manager = ConnectionManager()


@router.websocket("/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    payload = decode_token(token)

    if not payload:
        await websocket.close(code=4001)
        return

    user_id = int(payload.get("sub"))
    await manager.connect(websocket, user_id)

    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") == "message":
                async with async_session_maker() as db:
                    # Verify conversation access
                    conversation_id = data.get("conversation_id")
                    result = await db.execute(
                        select(Conversation)
                        .options(selectinload(Conversation.match))
                        .where(Conversation.id == conversation_id)
                    )
                    conversation = result.scalar_one_or_none()

                    if not conversation:
                        continue

                    match = conversation.match
                    if match.sender_id != user_id and match.receiver_id != user_id:
                        continue

                    # Create message
                    message = Message(
                        conversation_id=conversation_id,
                        sender_id=user_id,
                        content=data.get("content")
                    )
                    db.add(message)
                    await db.commit()
                    await db.refresh(message)

                    # Send to both users
                    message_data = {
                        "type": "new_message",
                        "message": {
                            "id": message.id,
                            "conversation_id": message.conversation_id,
                            "sender_id": message.sender_id,
                            "content": message.content,
                            "is_read": message.is_read,
                            "created_at": message.created_at.isoformat()
                        }
                    }

                    other_user_id = match.receiver_id if match.sender_id == user_id else match.sender_id
                    await manager.send_personal_message(message_data, user_id)
                    await manager.send_personal_message(message_data, other_user_id)

    except WebSocketDisconnect:
        manager.disconnect(user_id)


@router.get("/conversations", response_model=List[ConversationListResponse])
async def get_my_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Получить список диалогов текущего пользователя"""
    result = await db.execute(
        select(Conversation)
        .join(Match)
        .options(
            selectinload(Conversation.messages),
            selectinload(Conversation.match).selectinload(Match.sender),
            selectinload(Conversation.match).selectinload(Match.receiver)
        )
        .where(
            or_(Match.sender_id == current_user.id, Match.receiver_id == current_user.id),
            Match.status == MatchStatus.ACCEPTED
        )
        .order_by(Conversation.updated_at.desc())
    )
    conversations = result.scalars().all()

    response = []
    for conv in conversations:
        match = conv.match
        # Определяем собеседника
        if match.sender_id == current_user.id:
            participant = match.receiver
        else:
            participant = match.sender

        # Последнее сообщение
        last_message = None
        if conv.messages:
            sorted_messages = sorted(conv.messages, key=lambda m: m.created_at, reverse=True)
            last_msg = sorted_messages[0]
            last_message = MessageResponse(
                id=last_msg.id,
                conversation_id=last_msg.conversation_id,
                sender_id=last_msg.sender_id,
                content=last_msg.content,
                is_read=last_msg.is_read,
                created_at=last_msg.created_at
            )

        # Количество непрочитанных
        unread_count = sum(1 for m in conv.messages if not m.is_read and m.sender_id != current_user.id)

        response.append(ConversationListResponse(
            id=conv.id,
            match_id=conv.match_id,
            participant=ParticipantInfo(
                id=participant.id,
                first_name=participant.first_name,
                last_name=participant.last_name,
                avatar_url=participant.avatar_url,
                company_name=participant.company_name
            ),
            last_message=last_message,
            unread_count=unread_count,
            updated_at=conv.updated_at
        ))

    return response


@router.get("/conversations/{conversation_id}", response_model=ConversationDetailResponse)
async def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Получить диалог с сообщениями"""
    result = await db.execute(
        select(Conversation)
        .join(Match)
        .options(
            selectinload(Conversation.messages),
            selectinload(Conversation.match).selectinload(Match.sender),
            selectinload(Conversation.match).selectinload(Match.receiver)
        )
        .where(
            Conversation.id == conversation_id,
            or_(Match.sender_id == current_user.id, Match.receiver_id == current_user.id)
        )
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Диалог не найден"
        )

    match = conversation.match
    # Определяем собеседника
    if match.sender_id == current_user.id:
        participant = match.receiver
    else:
        participant = match.sender

    # Сортируем сообщения по времени
    sorted_messages = sorted(conversation.messages, key=lambda m: m.created_at)

    return ConversationDetailResponse(
        id=conversation.id,
        match_id=conversation.match_id,
        participant=ParticipantInfo(
            id=participant.id,
            first_name=participant.first_name,
            last_name=participant.last_name,
            avatar_url=participant.avatar_url,
            company_name=participant.company_name
        ),
        messages=[
            MessageResponse(
                id=m.id,
                conversation_id=m.conversation_id,
                sender_id=m.sender_id,
                content=m.content,
                is_read=m.is_read,
                created_at=m.created_at
            ) for m in sorted_messages
        ],
        created_at=conversation.created_at,
        updated_at=conversation.updated_at
    )


@router.post("/conversations/{conversation_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    conversation_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation)
        .join(Match)
        .where(
            Conversation.id == conversation_id,
            or_(Match.sender_id == current_user.id, Match.receiver_id == current_user.id)
        )
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    message = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        content=message_data.content
    )

    db.add(message)
    await db.commit()
    await db.refresh(message)

    return message


@router.put("/read/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def mark_as_read(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Message).where(
            Message.conversation_id == conversation_id,
            Message.sender_id != current_user.id,
            Message.is_read == False
        )
    )
    messages = result.scalars().all()

    for message in messages:
        message.is_read = True

    await db.commit()

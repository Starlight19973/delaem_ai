from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from sqlalchemy.orm import selectinload
from typing import List, Optional, Tuple

from ..models.user import User
from ..models.match import Match, MatchStatus
from ..models.message import Message, Conversation
from ..schemas.message import (
    MessageResponse, ConversationListResponse,
    ConversationDetailResponse, ParticipantInfo
)


async def get_user_conversations(db: AsyncSession, user_id: int) -> List[ConversationListResponse]:
    """Получение списка диалогов с последним сообщением и счётчиком непрочитанных"""
    result = await db.execute(
        select(Conversation)
        .join(Match)
        .options(
            selectinload(Conversation.messages),
            selectinload(Conversation.match).selectinload(Match.sender),
            selectinload(Conversation.match).selectinload(Match.receiver)
        )
        .where(
            or_(Match.sender_id == user_id, Match.receiver_id == user_id),
            Match.status == MatchStatus.ACCEPTED
        )
        .order_by(Conversation.updated_at.desc())
    )
    conversations = result.scalars().all()

    response = []
    for conv in conversations:
        match = conv.match
        if match.sender_id == user_id:
            participant = match.receiver
        else:
            participant = match.sender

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

        unread_count = sum(1 for m in conv.messages if not m.is_read and m.sender_id != user_id)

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


async def get_conversation_detail(
    db: AsyncSession,
    conversation_id: int,
    user_id: int
) -> ConversationDetailResponse:
    """Получение полного диалога с проверкой доступа"""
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
            or_(Match.sender_id == user_id, Match.receiver_id == user_id)
        )
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Диалог не найден"
        )

    match = conversation.match
    if match.sender_id == user_id:
        participant = match.receiver
    else:
        participant = match.sender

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


async def send_message(db: AsyncSession, conversation_id: int, user_id: int, content: str) -> Message:
    """Отправка сообщения с проверкой доступа к диалогу"""
    result = await db.execute(
        select(Conversation)
        .join(Match)
        .where(
            Conversation.id == conversation_id,
            or_(Match.sender_id == user_id, Match.receiver_id == user_id)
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
        sender_id=user_id,
        content=content
    )

    db.add(message)
    await db.commit()
    await db.refresh(message)

    return message


async def mark_conversation_as_read(db: AsyncSession, conversation_id: int, user_id: int) -> None:
    """Отметка всех сообщений в диалоге как прочитанных"""
    result = await db.execute(
        select(Message).where(
            Message.conversation_id == conversation_id,
            Message.sender_id != user_id,
            Message.is_read == False
        )
    )
    messages = result.scalars().all()

    for message in messages:
        message.is_read = True

    await db.commit()


async def create_ws_message(
    db: AsyncSession,
    conversation_id: int,
    sender_id: int,
    content: str
) -> Optional[Tuple[Message, int]]:
    """Создание сообщения через WebSocket. Возвращает (message, other_user_id) или None"""
    result = await db.execute(
        select(Conversation)
        .options(selectinload(Conversation.match))
        .where(Conversation.id == conversation_id)
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        return None

    match = conversation.match
    if match.sender_id != sender_id and match.receiver_id != sender_id:
        return None

    message = Message(
        conversation_id=conversation_id,
        sender_id=sender_id,
        content=content
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)

    other_user_id = match.receiver_id if match.sender_id == sender_id else match.sender_id

    return message, other_user_id

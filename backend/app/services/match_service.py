from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from typing import List, Optional

from ..models.user import User
from ..models.match import Match, MatchStatus
from ..models.message import Conversation
from ..schemas.match import MatchCreate, MatchAction


async def create_match(db: AsyncSession, sender: User, match_data: MatchCreate) -> Match:
    """Создание мэтча с проверкой дублей и обработкой взаимного интереса"""
    result = await db.execute(
        select(Match).where(
            or_(
                and_(Match.sender_id == sender.id, Match.receiver_id == match_data.receiver_id),
                and_(Match.sender_id == match_data.receiver_id, Match.receiver_id == sender.id)
            )
        )
    )
    existing_match = result.scalar_one_or_none()

    if existing_match:
        if existing_match.sender_id == match_data.receiver_id and existing_match.status == MatchStatus.PENDING:
            existing_match.status = MatchStatus.ACCEPTED
            conversation = Conversation(match_id=existing_match.id)
            db.add(conversation)
            await db.commit()
            await db.refresh(existing_match)
            return existing_match
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Match already exists"
            )

    match = Match(
        sender_id=sender.id,
        receiver_id=match_data.receiver_id,
        vacancy_id=match_data.vacancy_id,
        resume_id=match_data.resume_id,
        sender_type=sender.role.value
    )

    db.add(match)
    await db.commit()
    await db.refresh(match)

    return match


async def get_user_matches(
    db: AsyncSession,
    user_id: int,
    match_status: Optional[str] = None
) -> List[Match]:
    """Получение мэтчей пользователя"""
    query = select(Match).where(
        or_(Match.sender_id == user_id, Match.receiver_id == user_id)
    )

    if match_status:
        query = query.where(Match.status == match_status)

    result = await db.execute(query)
    return result.scalars().all()


async def get_pending_matches(db: AsyncSession, user_id: int) -> List[Match]:
    """Получение входящих ожидающих мэтчей"""
    result = await db.execute(
        select(Match).where(
            Match.receiver_id == user_id,
            Match.status == MatchStatus.PENDING
        )
    )
    return result.scalars().all()


async def respond_to_match(
    db: AsyncSession,
    match_id: int,
    user_id: int,
    action: MatchAction
) -> Match:
    """Ответ на мэтч (принять/отклонить)"""
    result = await db.execute(
        select(Match).where(Match.id == match_id, Match.receiver_id == user_id)
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    if match.status != MatchStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Match is not pending"
        )

    match.status = action.action

    if action.action == MatchStatus.ACCEPTED:
        conversation = Conversation(match_id=match.id)
        db.add(conversation)

    await db.commit()
    await db.refresh(match)

    return match

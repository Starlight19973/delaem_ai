from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....models.match import Match, MatchStatus
from ....models.message import Conversation
from ....schemas.match import MatchCreate, MatchResponse, MatchAction
from ...deps import get_current_user

router = APIRouter(prefix="/matches", tags=["Matches"])


@router.post("/", response_model=MatchResponse, status_code=status.HTTP_201_CREATED)
async def create_match(
    match_data: MatchCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if match already exists
    result = await db.execute(
        select(Match).where(
            or_(
                and_(Match.sender_id == current_user.id, Match.receiver_id == match_data.receiver_id),
                and_(Match.sender_id == match_data.receiver_id, Match.receiver_id == current_user.id)
            )
        )
    )
    existing_match = result.scalar_one_or_none()

    if existing_match:
        # If the other user already sent a match request, accept it (mutual match)
        if existing_match.sender_id == match_data.receiver_id and existing_match.status == MatchStatus.PENDING:
            existing_match.status = MatchStatus.ACCEPTED

            # Create conversation
            conversation = Conversation(match_id=existing_match.id)
            db.add(conversation)

            await db.commit()
            await db.refresh(existing_match)
            return existing_match
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Вы уже откликнулись на эту вакансию"
            )

    match = Match(
        sender_id=current_user.id,
        receiver_id=match_data.receiver_id,
        vacancy_id=match_data.vacancy_id,
        resume_id=match_data.resume_id,
        sender_type=current_user.role.value
    )

    db.add(match)
    await db.commit()
    await db.refresh(match)

    return match


@router.get("/", response_model=List[MatchResponse])
async def get_my_matches(
    status: str = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(Match).where(
        or_(Match.sender_id == current_user.id, Match.receiver_id == current_user.id)
    )

    if status:
        query = query.where(Match.status == status)

    result = await db.execute(query)
    return result.scalars().all()


@router.get("/pending", response_model=List[MatchResponse])
async def get_pending_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Match).where(
            Match.receiver_id == current_user.id,
            Match.status == MatchStatus.PENDING
        )
    )
    return result.scalars().all()


@router.put("/{match_id}", response_model=MatchResponse)
async def respond_to_match(
    match_id: int,
    action: MatchAction,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Match).where(Match.id == match_id, Match.receiver_id == current_user.id)
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Отклик не найден"
        )

    if match.status != MatchStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Этот отклик уже обработан"
        )

    match.status = action.action

    # If accepted, create conversation
    if action.action == MatchStatus.ACCEPTED:
        conversation = Conversation(match_id=match.id)
        db.add(conversation)

    await db.commit()
    await db.refresh(match)

    return match

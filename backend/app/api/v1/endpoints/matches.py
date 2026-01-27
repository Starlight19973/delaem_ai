from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....schemas.match import MatchCreate, MatchResponse, MatchAction
from ....services import match_service
from ...deps import get_current_user

router = APIRouter(prefix="/matches", tags=["Matches"])


@router.post("/", response_model=MatchResponse, status_code=status.HTTP_201_CREATED)
async def create_match(
    match_data: MatchCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await match_service.create_match(db, current_user, match_data)


@router.get("/", response_model=List[MatchResponse])
async def get_my_matches(
    status: str = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await match_service.get_user_matches(db, current_user.id, status)


@router.get("/pending", response_model=List[MatchResponse])
async def get_pending_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await match_service.get_pending_matches(db, current_user.id)


@router.put("/{match_id}", response_model=MatchResponse)
async def respond_to_match(
    match_id: int,
    action: MatchAction,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await match_service.respond_to_match(db, match_id, current_user.id, action)

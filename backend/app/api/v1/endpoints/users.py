from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from ....core.database import get_db
from ....models.user import User
from ....schemas.user import UserResponse, UserUpdate
from ....services import user_service
from ...deps import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_me(
    user_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await user_service.update_user(db, current_user, user_data)


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    return await user_service.get_user_by_id(db, user_id)

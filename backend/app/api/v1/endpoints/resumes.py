from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse
from ....services import resume_service
from ...deps import get_current_user, get_current_worker

router = APIRouter(prefix="/resumes", tags=["Resumes"])


@router.post("/", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def create_resume(
    resume_data: ResumeCreate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    return await resume_service.create_resume(db, current_user.id, resume_data)


@router.get("/me", response_model=ResumeResponse)
async def get_my_resume(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    return await resume_service.get_resume_by_user(db, current_user.id)


@router.put("/me", response_model=ResumeResponse)
async def update_my_resume(
    resume_data: ResumeUpdate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    return await resume_service.update_resume(db, current_user.id, resume_data)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_resume(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    await resume_service.delete_resume(db, current_user.id)


@router.get("/", response_model=List[ResumeResponse])
async def get_resumes(
    skip: int = 0,
    limit: int = 20,
    city: str = None,
    employment_type: str = None,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    return await resume_service.list_resumes(db, skip, limit, city, employment_type)


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    return await resume_service.get_resume_by_id(db, resume_id)

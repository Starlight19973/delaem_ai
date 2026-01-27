from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....schemas.vacancy import VacancyCreate, VacancyUpdate, VacancyResponse
from ....services import vacancy_service
from ...deps import get_current_user, get_current_employer

router = APIRouter(prefix="/vacancies", tags=["Vacancies"])


@router.post("/", response_model=VacancyResponse, status_code=status.HTTP_201_CREATED)
async def create_vacancy(
    vacancy_data: VacancyCreate,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    return await vacancy_service.create_vacancy(db, current_user.id, vacancy_data)


@router.get("/my", response_model=List[VacancyResponse])
async def get_my_vacancies(
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    return await vacancy_service.get_employer_vacancies(db, current_user.id)


@router.get("/", response_model=List[VacancyResponse])
async def get_vacancies(
    skip: int = 0,
    limit: int = 20,
    city: str = None,
    employment_type: str = None,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    return await vacancy_service.list_vacancies(db, skip, limit, city, employment_type)


@router.get("/{vacancy_id}", response_model=VacancyResponse)
async def get_vacancy(
    vacancy_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    return await vacancy_service.get_vacancy_by_id(db, vacancy_id)


@router.put("/{vacancy_id}", response_model=VacancyResponse)
async def update_vacancy(
    vacancy_id: int,
    vacancy_data: VacancyUpdate,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    return await vacancy_service.update_vacancy(db, vacancy_id, current_user.id, vacancy_data)


@router.delete("/{vacancy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vacancy(
    vacancy_id: int,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    await vacancy_service.delete_vacancy(db, vacancy_id, current_user.id)

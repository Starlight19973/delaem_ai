from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....models.vacancy import Vacancy, VacancyRequirement
from ....schemas.vacancy import VacancyCreate, VacancyUpdate, VacancyResponse
from ...deps import get_current_user, get_current_employer

router = APIRouter(prefix="/vacancies", tags=["Vacancies"])


@router.post("/", response_model=VacancyResponse, status_code=status.HTTP_201_CREATED)
async def create_vacancy(
    vacancy_data: VacancyCreate,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    vacancy = Vacancy(
        employer_id=current_user.id,
        title=vacancy_data.title,
        description=vacancy_data.description,
        salary_min=vacancy_data.salary_min,
        salary_max=vacancy_data.salary_max,
        employment_type=vacancy_data.employment_type,
        experience_required=vacancy_data.experience_required,
        city=vacancy_data.city
    )

    db.add(vacancy)
    await db.flush()

    # Add requirements
    for req_data in vacancy_data.requirements:
        req = VacancyRequirement(vacancy_id=vacancy.id, **req_data.model_dump())
        db.add(req)

    await db.commit()

    result = await db.execute(
        select(Vacancy)
        .options(selectinload(Vacancy.requirements))
        .where(Vacancy.id == vacancy.id)
    )
    return result.scalar_one()


@router.get("/my", response_model=List[VacancyResponse])
async def get_my_vacancies(
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Vacancy)
        .options(selectinload(Vacancy.requirements))
        .where(Vacancy.employer_id == current_user.id)
    )
    return result.scalars().all()


@router.get("/", response_model=List[VacancyResponse])
async def get_vacancies(
    skip: int = 0,
    limit: int = 20,
    city: str = None,
    employment_type: str = None,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    query = select(Vacancy).options(selectinload(Vacancy.requirements)).where(Vacancy.is_active == True)

    if city:
        query = query.where(Vacancy.city == city)
    if employment_type:
        query = query.where(Vacancy.employment_type == employment_type)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{vacancy_id}", response_model=VacancyResponse)
async def get_vacancy(
    vacancy_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Vacancy)
        .options(selectinload(Vacancy.requirements))
        .where(Vacancy.id == vacancy_id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Вакансия не найдена"
        )

    return vacancy


@router.put("/{vacancy_id}", response_model=VacancyResponse)
async def update_vacancy(
    vacancy_id: int,
    vacancy_data: VacancyUpdate,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Vacancy)
        .options(selectinload(Vacancy.requirements))
        .where(Vacancy.id == vacancy_id, Vacancy.employer_id == current_user.id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Вакансия не найдена"
        )

    update_data = vacancy_data.model_dump(exclude_unset=True, exclude={"requirements"})
    for field, value in update_data.items():
        setattr(vacancy, field, value)

    if vacancy_data.requirements is not None:
        for req in vacancy.requirements:
            await db.delete(req)
        for req_data in vacancy_data.requirements:
            req = VacancyRequirement(vacancy_id=vacancy.id, **req_data.model_dump())
            db.add(req)

    await db.commit()

    result = await db.execute(
        select(Vacancy)
        .options(selectinload(Vacancy.requirements))
        .where(Vacancy.id == vacancy.id)
    )
    return result.scalar_one()


@router.delete("/{vacancy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vacancy(
    vacancy_id: int,
    current_user: User = Depends(get_current_employer),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Vacancy).where(Vacancy.id == vacancy_id, Vacancy.employer_id == current_user.id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Вакансия не найдена"
        )

    await db.delete(vacancy)
    await db.commit()

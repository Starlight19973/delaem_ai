from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from ..models.vacancy import Vacancy, VacancyRequirement
from ..schemas.vacancy import VacancyCreate, VacancyUpdate


def _get_vacancy_query():
    """Базовый запрос с загрузкой требований"""
    return select(Vacancy).options(selectinload(Vacancy.requirements))


async def create_vacancy(db: AsyncSession, employer_id: int, vacancy_data: VacancyCreate) -> Vacancy:
    """Создание вакансии с требованиями"""
    vacancy = Vacancy(
        employer_id=employer_id,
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

    for req_data in vacancy_data.requirements:
        req = VacancyRequirement(vacancy_id=vacancy.id, **req_data.model_dump())
        db.add(req)

    await db.commit()

    result = await db.execute(
        _get_vacancy_query().where(Vacancy.id == vacancy.id)
    )
    return result.scalar_one()


async def get_employer_vacancies(db: AsyncSession, employer_id: int) -> List[Vacancy]:
    """Получение вакансий работодателя"""
    result = await db.execute(
        _get_vacancy_query().where(Vacancy.employer_id == employer_id)
    )
    return result.scalars().all()


async def list_vacancies(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 20,
    city: Optional[str] = None,
    employment_type: Optional[str] = None
) -> List[Vacancy]:
    """Список вакансий с фильтрацией"""
    query = _get_vacancy_query().where(Vacancy.is_active == True)

    if city:
        query = query.where(Vacancy.city == city)
    if employment_type:
        query = query.where(Vacancy.employment_type == employment_type)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_vacancy_by_id(db: AsyncSession, vacancy_id: int) -> Vacancy:
    """Получение вакансии по ID"""
    result = await db.execute(
        _get_vacancy_query().where(Vacancy.id == vacancy_id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vacancy not found"
        )

    return vacancy


async def update_vacancy(
    db: AsyncSession,
    vacancy_id: int,
    employer_id: int,
    vacancy_data: VacancyUpdate
) -> Vacancy:
    """Обновление вакансии с проверкой владения"""
    result = await db.execute(
        _get_vacancy_query().where(Vacancy.id == vacancy_id, Vacancy.employer_id == employer_id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vacancy not found"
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
        _get_vacancy_query().where(Vacancy.id == vacancy.id)
    )
    return result.scalar_one()


async def delete_vacancy(db: AsyncSession, vacancy_id: int, employer_id: int) -> None:
    """Удаление вакансии с проверкой владения"""
    result = await db.execute(
        select(Vacancy).where(Vacancy.id == vacancy_id, Vacancy.employer_id == employer_id)
    )
    vacancy = result.scalar_one_or_none()

    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vacancy not found"
        )

    await db.delete(vacancy)
    await db.commit()

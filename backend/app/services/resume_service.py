from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from ..models.user import User
from ..models.resume import Resume, Skill, Experience, Education, Language
from ..schemas.resume import ResumeCreate, ResumeUpdate


def _get_resume_query():
    """Базовый запрос с загрузкой всех связей"""
    return select(Resume).options(
        selectinload(Resume.skills),
        selectinload(Resume.experiences),
        selectinload(Resume.education),
        selectinload(Resume.languages)
    )


async def _add_nested_entities(db: AsyncSession, resume_id: int, resume_data) -> None:
    """Добавление вложенных сущностей (skills, languages, experiences, education)"""
    for skill_data in (resume_data.skills or []):
        db.add(Skill(resume_id=resume_id, **skill_data.model_dump()))

    for lang_data in (resume_data.languages or []):
        db.add(Language(resume_id=resume_id, **lang_data.model_dump()))

    for exp_data in (resume_data.experiences or []):
        db.add(Experience(resume_id=resume_id, **exp_data.model_dump()))

    for edu_data in (resume_data.education or []):
        db.add(Education(resume_id=resume_id, **edu_data.model_dump()))


async def _replace_nested_entities(db: AsyncSession, resume: Resume, resume_data: ResumeUpdate) -> None:
    """Замена вложенных сущностей (удаление старых + добавление новых)"""
    if resume_data.skills is not None:
        for skill in resume.skills:
            await db.delete(skill)
        for skill_data in resume_data.skills:
            db.add(Skill(resume_id=resume.id, **skill_data.model_dump()))

    if resume_data.languages is not None:
        for lang in resume.languages:
            await db.delete(lang)
        for lang_data in resume_data.languages:
            db.add(Language(resume_id=resume.id, **lang_data.model_dump()))

    if resume_data.experiences is not None:
        for exp in resume.experiences:
            await db.delete(exp)
        for exp_data in resume_data.experiences:
            db.add(Experience(resume_id=resume.id, **exp_data.model_dump()))

    if resume_data.education is not None:
        for edu in resume.education:
            await db.delete(edu)
        for edu_data in resume_data.education:
            db.add(Education(resume_id=resume.id, **edu_data.model_dump()))


async def create_resume(db: AsyncSession, user_id: int, resume_data: ResumeCreate) -> Resume:
    """Создание резюме с вложенными сущностями"""
    result = await db.execute(select(Resume).where(Resume.user_id == user_id))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="У вас уже есть резюме. Используйте обновление."
        )

    resume = Resume(
        user_id=user_id,
        title=resume_data.title,
        summary=resume_data.summary,
        desired_position=resume_data.desired_position,
        desired_salary_min=resume_data.desired_salary_min,
        desired_salary_max=resume_data.desired_salary_max,
        experience_years=resume_data.experience_years,
        employment_type=resume_data.employment_type,
        schedule=resume_data.schedule,
        relocation=resume_data.relocation,
        business_trips=resume_data.business_trips,
        citizenship=resume_data.citizenship,
        work_permit=resume_data.work_permit
    )

    db.add(resume)
    await db.flush()

    await _add_nested_entities(db, resume.id, resume_data)

    await db.commit()

    result = await db.execute(
        _get_resume_query().where(Resume.id == resume.id)
    )
    return result.scalar_one()


async def get_resume_by_user(db: AsyncSession, user_id: int) -> Resume:
    """Получение резюме пользователя"""
    result = await db.execute(
        _get_resume_query().where(Resume.user_id == user_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено. Создайте резюме."
        )

    return resume


async def update_resume(db: AsyncSession, user_id: int, resume_data: ResumeUpdate) -> Resume:
    """Обновление резюме с заменой вложенных сущностей"""
    result = await db.execute(
        _get_resume_query().where(Resume.user_id == user_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено. Сначала создайте резюме."
        )

    update_data = resume_data.model_dump(
        exclude_unset=True,
        exclude={"skills", "languages", "experiences", "education"}
    )
    for field, value in update_data.items():
        setattr(resume, field, value)

    await _replace_nested_entities(db, resume, resume_data)

    await db.commit()

    result = await db.execute(
        _get_resume_query().where(Resume.id == resume.id)
    )
    return result.scalar_one()


async def delete_resume(db: AsyncSession, user_id: int) -> None:
    """Удаление резюме пользователя"""
    result = await db.execute(
        select(Resume).where(Resume.user_id == user_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено"
        )

    await db.delete(resume)
    await db.commit()


async def list_resumes(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 20,
    city: Optional[str] = None,
    employment_type: Optional[str] = None
) -> List[Resume]:
    """Список резюме с фильтрацией"""
    query = _get_resume_query()

    if city:
        query = query.join(Resume.user).where(User.city == city)
    if employment_type:
        query = query.where(Resume.employment_type == employment_type)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_resume_by_id(db: AsyncSession, resume_id: int) -> Resume:
    """Получение резюме по ID"""
    result = await db.execute(
        _get_resume_query().where(Resume.id == resume_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено"
        )

    return resume

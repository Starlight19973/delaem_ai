from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....models.resume import Resume, Skill, Experience, Education, Language
from ....schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse
from ...deps import get_current_user, get_current_worker

router = APIRouter(prefix="/resumes", tags=["Resumes"])


def get_resume_query():
    """Базовый запрос с загрузкой всех связей"""
    return select(Resume).options(
        selectinload(Resume.skills),
        selectinload(Resume.experiences),
        selectinload(Resume.education),
        selectinload(Resume.languages)
    )


@router.post("/", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def create_resume(
    resume_data: ResumeCreate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """Создание резюме для соискателя"""
    # Проверяем, нет ли уже резюме
    result = await db.execute(select(Resume).where(Resume.user_id == current_user.id))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="У вас уже есть резюме. Используйте обновление."
        )

    # Создаём резюме
    resume = Resume(
        user_id=current_user.id,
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

    # Добавляем навыки
    for skill_data in (resume_data.skills or []):
        skill = Skill(resume_id=resume.id, **skill_data.model_dump())
        db.add(skill)

    # Добавляем языки
    for lang_data in (resume_data.languages or []):
        lang = Language(resume_id=resume.id, **lang_data.model_dump())
        db.add(lang)

    # Добавляем опыт работы
    for exp_data in (resume_data.experiences or []):
        exp = Experience(resume_id=resume.id, **exp_data.model_dump())
        db.add(exp)

    # Добавляем образование
    for edu_data in (resume_data.education or []):
        edu = Education(resume_id=resume.id, **edu_data.model_dump())
        db.add(edu)

    await db.commit()

    # Перезагружаем с отношениями
    result = await db.execute(
        get_resume_query().where(Resume.id == resume.id)
    )
    return result.scalar_one()


@router.get("/me", response_model=ResumeResponse)
async def get_my_resume(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """Получение своего резюме"""
    result = await db.execute(
        get_resume_query().where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено. Создайте резюме."
        )

    return resume


@router.put("/me", response_model=ResumeResponse)
async def update_my_resume(
    resume_data: ResumeUpdate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """Обновление своего резюме"""
    result = await db.execute(
        get_resume_query().where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено. Сначала создайте резюме."
        )

    # Обновляем основные поля
    update_data = resume_data.model_dump(
        exclude_unset=True,
        exclude={"skills", "languages", "experiences", "education"}
    )
    for field, value in update_data.items():
        setattr(resume, field, value)

    # Обновляем навыки
    if resume_data.skills is not None:
        for skill in resume.skills:
            await db.delete(skill)
        for skill_data in resume_data.skills:
            skill = Skill(resume_id=resume.id, **skill_data.model_dump())
            db.add(skill)

    # Обновляем языки
    if resume_data.languages is not None:
        for lang in resume.languages:
            await db.delete(lang)
        for lang_data in resume_data.languages:
            lang = Language(resume_id=resume.id, **lang_data.model_dump())
            db.add(lang)

    # Обновляем опыт работы
    if resume_data.experiences is not None:
        for exp in resume.experiences:
            await db.delete(exp)
        for exp_data in resume_data.experiences:
            exp = Experience(resume_id=resume.id, **exp_data.model_dump())
            db.add(exp)

    # Обновляем образование
    if resume_data.education is not None:
        for edu in resume.education:
            await db.delete(edu)
        for edu_data in resume_data.education:
            edu = Education(resume_id=resume.id, **edu_data.model_dump())
            db.add(edu)

    await db.commit()

    # Перезагружаем
    result = await db.execute(
        get_resume_query().where(Resume.id == resume.id)
    )
    return result.scalar_one()


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_resume(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    """Удаление своего резюме"""
    result = await db.execute(
        select(Resume).where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено"
        )

    await db.delete(resume)
    await db.commit()


@router.get("/", response_model=List[ResumeResponse])
async def get_resumes(
    skip: int = 0,
    limit: int = 20,
    city: str = None,
    employment_type: str = None,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    """Получение списка резюме (для работодателей)"""
    query = get_resume_query()

    if city:
        # Фильтр по городу через user
        query = query.join(Resume.user).where(User.city == city)
    if employment_type:
        query = query.where(Resume.employment_type == employment_type)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    """Получение резюме по ID"""
    result = await db.execute(
        get_resume_query().where(Resume.id == resume_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено"
        )

    return resume

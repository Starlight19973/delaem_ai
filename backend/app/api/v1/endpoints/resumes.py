from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from ....core.database import get_db
from ....models.user import User
from ....models.resume import Resume, Skill, Experience, Education
from ....schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse
from ...deps import get_current_user, get_current_worker

router = APIRouter(prefix="/resumes", tags=["Resumes"])


@router.post("/", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def create_resume(
    resume_data: ResumeCreate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    # Check if user already has a resume
    result = await db.execute(select(Resume).where(Resume.user_id == current_user.id))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already has a resume"
        )

    # Create resume
    resume = Resume(
        user_id=current_user.id,
        title=resume_data.title,
        summary=resume_data.summary,
        desired_position=resume_data.desired_position,
        desired_salary_min=resume_data.desired_salary_min,
        desired_salary_max=resume_data.desired_salary_max,
        experience_years=resume_data.experience_years,
        employment_type=resume_data.employment_type
    )

    db.add(resume)
    await db.flush()

    # Add skills
    for skill_data in resume_data.skills:
        skill = Skill(resume_id=resume.id, **skill_data.model_dump())
        db.add(skill)

    # Add experiences
    for exp_data in resume_data.experiences:
        exp = Experience(resume_id=resume.id, **exp_data.model_dump())
        db.add(exp)

    # Add education
    for edu_data in resume_data.education:
        edu = Education(resume_id=resume.id, **edu_data.model_dump())
        db.add(edu)

    await db.commit()

    # Reload with relationships
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .where(Resume.id == resume.id)
    )
    return result.scalar_one()


@router.get("/me", response_model=ResumeResponse)
async def get_my_resume(
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    return resume


@router.put("/me", response_model=ResumeResponse)
async def update_my_resume(
    resume_data: ResumeUpdate,
    current_user: User = Depends(get_current_worker),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    update_data = resume_data.model_dump(exclude_unset=True, exclude={"skills", "experiences", "education"})
    for field, value in update_data.items():
        setattr(resume, field, value)

    # Update skills if provided
    if resume_data.skills is not None:
        for skill in resume.skills:
            await db.delete(skill)
        for skill_data in resume_data.skills:
            skill = Skill(resume_id=resume.id, **skill_data.model_dump())
            db.add(skill)

    # Update experiences if provided
    if resume_data.experiences is not None:
        for exp in resume.experiences:
            await db.delete(exp)
        for exp_data in resume_data.experiences:
            exp = Experience(resume_id=resume.id, **exp_data.model_dump())
            db.add(exp)

    # Update education if provided
    if resume_data.education is not None:
        for edu in resume.education:
            await db.delete(edu)
        for edu_data in resume_data.education:
            edu = Education(resume_id=resume.id, **edu_data.model_dump())
            db.add(edu)

    await db.commit()

    # Reload
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .where(Resume.id == resume.id)
    )
    return result.scalar_one()


@router.get("/", response_model=List[ResumeResponse])
async def get_resumes(
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: int,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Resume)
        .options(selectinload(Resume.skills), selectinload(Resume.experiences), selectinload(Resume.education))
        .where(Resume.id == resume_id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    return resume

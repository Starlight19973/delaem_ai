from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import selectinload
from typing import List, Union
from ....core.database import get_db
from ....models.user import User, UserRole
from ....models.match import Match, MatchStatus
from ....models.vacancy import Vacancy
from ....models.resume import Resume
from ....models.message import Conversation
from ....schemas.swipe import (
    SwipeVacancyItem, SwipeResumeItem,
    SwipeLikeRequest, SwipeLikeResponse, SwipeSkipRequest,
)
from ....schemas.match import MatchResponse
from ...deps import get_current_user

router = APIRouter(prefix="/swipe", tags=["Swipe"])


@router.get("/feed", response_model=List[Union[SwipeVacancyItem, SwipeResumeItem]])
async def get_feed(
    skip: int = 0,
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Лента для свайпов: worker видит вакансии, employer видит резюме."""

    if current_user.role == UserRole.WORKER:
        return await _feed_for_worker(current_user, skip, limit, db)
    elif current_user.role == UserRole.EMPLOYER:
        return await _feed_for_employer(current_user, skip, limit, db)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Администраторы не могут использовать свайпы",
        )


@router.post("/like", response_model=SwipeLikeResponse)
async def like_item(
    data: SwipeLikeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Свайп вправо — лайк вакансии или резюме."""

    if current_user.role == UserRole.WORKER:
        receiver_id, vacancy_id, resume_id = await _resolve_worker_like(
            current_user, data.item_id, db
        )
    elif current_user.role == UserRole.EMPLOYER:
        receiver_id, vacancy_id, resume_id = await _resolve_employer_like(
            current_user, data.item_id, db
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Администраторы не могут использовать свайпы",
        )

    # Проверяем существующий мэтч между пользователями
    existing = await db.execute(
        select(Match).where(
            or_(
                and_(
                    Match.sender_id == current_user.id,
                    Match.receiver_id == receiver_id,
                ),
                and_(
                    Match.sender_id == receiver_id,
                    Match.receiver_id == current_user.id,
                ),
            )
        )
    )
    existing_match = existing.scalar_one_or_none()

    if existing_match:
        return await _handle_existing_match(
            existing_match, current_user, receiver_id,
            vacancy_id, resume_id, db,
        )

    # Создаём новый мэтч
    match = Match(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        vacancy_id=vacancy_id,
        resume_id=resume_id,
        sender_type=current_user.role.value,
        status=MatchStatus.PENDING,
    )
    db.add(match)
    await db.commit()
    await db.refresh(match)

    return SwipeLikeResponse(
        match=MatchResponse.model_validate(match),
        is_mutual=False,
    )


@router.post("/skip", status_code=status.HTTP_204_NO_CONTENT)
async def skip_item(
    data: SwipeSkipRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Свайп влево — пропуск. Элемент больше не появится в ленте."""

    if current_user.role == UserRole.WORKER:
        result = await db.execute(
            select(Vacancy).where(Vacancy.id == data.item_id)
        )
        vacancy = result.scalar_one_or_none()
        if not vacancy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Вакансия не найдена",
            )
        receiver_id = vacancy.employer_id
        vacancy_id = vacancy.id
        resume_id = None

    elif current_user.role == UserRole.EMPLOYER:
        result = await db.execute(
            select(Resume).where(Resume.id == data.item_id)
        )
        resume = result.scalar_one_or_none()
        if not resume:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Резюме не найдено",
            )
        receiver_id = resume.user_id
        vacancy_id = None
        resume_id = resume.id

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Администраторы не могут использовать свайпы",
        )

    # Проверяем, не свайпали ли уже
    existing = await db.execute(
        select(Match).where(
            Match.sender_id == current_user.id,
            Match.receiver_id == receiver_id,
        )
    )
    existing_match = existing.scalar_one_or_none()

    if existing_match:
        return

    # Создаём «отклонённый» мэтч для фильтрации в ленте
    match = Match(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        vacancy_id=vacancy_id,
        resume_id=resume_id,
        sender_type=current_user.role.value,
        status=MatchStatus.REJECTED,
    )
    db.add(match)
    await db.commit()


# ── Вспомогательные функции ──────────────────────────────────────────


async def _feed_for_worker(
    user: User, skip: int, limit: int, db: AsyncSession
) -> List[SwipeVacancyItem]:
    """Лента вакансий для соискателя."""

    # Проверяем наличие резюме
    resume_result = await db.execute(
        select(Resume.id).where(Resume.user_id == user.id)
    )
    if not resume_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Создайте резюме, чтобы начать поиск вакансий",
        )

    # ID вакансий, на которые уже свайпали
    swiped = await db.execute(
        select(Match.vacancy_id).where(
            Match.sender_id == user.id,
            Match.vacancy_id.isnot(None),
        )
    )
    swiped_ids = [row[0] for row in swiped.all()]

    query = (
        select(Vacancy)
        .options(selectinload(Vacancy.employer), selectinload(Vacancy.requirements))
        .where(Vacancy.is_active == True)  # noqa: E712
    )
    if swiped_ids:
        query = query.where(Vacancy.id.notin_(swiped_ids))

    query = query.order_by(Vacancy.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    vacancies = result.scalars().all()

    return [
        SwipeVacancyItem(
            id=v.id,
            title=v.title,
            description=v.description,
            company_name=v.employer.company_name if v.employer else None,
            city=v.city,
            salary_min=v.salary_min,
            salary_max=v.salary_max,
            employment_type=v.employment_type,
            experience_required=v.experience_required or 0,
            requirements=[r.skill_name for r in v.requirements],
            employer_id=v.employer_id,
        )
        for v in vacancies
    ]


async def _feed_for_employer(
    user: User, skip: int, limit: int, db: AsyncSession
) -> List[SwipeResumeItem]:
    """Лента резюме для работодателя."""

    swiped = await db.execute(
        select(Match.resume_id).where(
            Match.sender_id == user.id,
            Match.resume_id.isnot(None),
        )
    )
    swiped_ids = [row[0] for row in swiped.all()]

    query = select(Resume).options(
        selectinload(Resume.user), selectinload(Resume.skills)
    )
    if swiped_ids:
        query = query.where(Resume.id.notin_(swiped_ids))

    query = query.order_by(Resume.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    resumes = result.scalars().all()

    return [
        SwipeResumeItem(
            id=r.id,
            title=r.title,
            summary=r.summary,
            user_name=(
                f"{r.user.first_name} {r.user.last_name}" if r.user else "Неизвестно"
            ),
            city=r.user.city if r.user else None,
            desired_salary_min=r.desired_salary_min,
            desired_salary_max=r.desired_salary_max,
            experience_years=r.experience_years or 0,
            employment_type=r.employment_type,
            skills=[s.name for s in r.skills],
            user_id=r.user_id,
        )
        for r in resumes
    ]


async def _resolve_worker_like(
    user: User, vacancy_id: int, db: AsyncSession
) -> tuple[int, int, int]:
    """Определяет receiver_id, vacancy_id, resume_id для лайка worker'а."""

    result = await db.execute(
        select(Vacancy).where(Vacancy.id == vacancy_id, Vacancy.is_active == True)  # noqa: E712
    )
    vacancy = result.scalar_one_or_none()
    if not vacancy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Вакансия не найдена",
        )

    resume_result = await db.execute(
        select(Resume).where(Resume.user_id == user.id)
    )
    resume = resume_result.scalar_one_or_none()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Создайте резюме, чтобы откликаться на вакансии",
        )

    return vacancy.employer_id, vacancy.id, resume.id


async def _resolve_employer_like(
    user: User, resume_id: int, db: AsyncSession
) -> tuple[int, None, int]:
    """Определяет receiver_id, vacancy_id, resume_id для лайка employer'а."""

    result = await db.execute(select(Resume).where(Resume.id == resume_id))
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Резюме не найдено",
        )

    return resume.user_id, None, resume.id


async def _handle_existing_match(
    existing_match: Match,
    current_user: User,
    receiver_id: int,
    vacancy_id: int | None,
    resume_id: int | None,
    db: AsyncSession,
) -> SwipeLikeResponse:
    """Обрабатывает случай, когда мэтч между пользователями уже существует."""

    # Взаимный мэтч: другой пользователь уже лайкнул, и мэтч ещё pending
    if (
        existing_match.sender_id == receiver_id
        and existing_match.status == MatchStatus.PENDING
    ):
        existing_match.status = MatchStatus.ACCEPTED
        conversation = Conversation(match_id=existing_match.id)
        db.add(conversation)
        await db.commit()
        await db.refresh(existing_match)
        return SwipeLikeResponse(
            match=MatchResponse.model_validate(existing_match),
            is_mutual=True,
        )

    # Пользователь ранее скипнул, теперь хочет лайкнуть
    if (
        existing_match.sender_id == current_user.id
        and existing_match.status == MatchStatus.REJECTED
    ):
        existing_match.status = MatchStatus.PENDING
        existing_match.vacancy_id = vacancy_id
        existing_match.resume_id = resume_id
        await db.commit()
        await db.refresh(existing_match)
        return SwipeLikeResponse(
            match=MatchResponse.model_validate(existing_match),
            is_mutual=False,
        )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Вы уже откликнулись",
    )

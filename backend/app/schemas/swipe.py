from pydantic import BaseModel
from typing import Optional, List
from .match import MatchResponse


class SwipeVacancyItem(BaseModel):
    id: int
    title: str
    description: str
    company_name: Optional[str] = None
    city: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    employment_type: Optional[str] = None
    experience_required: int = 0
    requirements: List[str] = []
    employer_id: int
    type: str = "vacancy"

    class Config:
        from_attributes = True


class SwipeResumeItem(BaseModel):
    id: int
    title: str
    summary: Optional[str] = None
    user_name: str
    city: Optional[str] = None
    desired_salary_min: Optional[int] = None
    desired_salary_max: Optional[int] = None
    experience_years: float = 0
    employment_type: Optional[str] = None
    skills: List[str] = []
    user_id: int
    type: str = "resume"

    class Config:
        from_attributes = True


class SwipeLikeRequest(BaseModel):
    item_id: int


class SwipeSkipRequest(BaseModel):
    item_id: int


class SwipeLikeResponse(BaseModel):
    match: MatchResponse
    is_mutual: bool

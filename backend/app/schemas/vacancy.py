from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class VacancyRequirementCreate(BaseModel):
    skill_name: str
    is_required: bool = True
    min_level: Optional[str] = None


class VacancyRequirementResponse(VacancyRequirementCreate):
    id: int

    class Config:
        from_attributes = True


class VacancyBase(BaseModel):
    title: str
    description: str
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    employment_type: Optional[str] = None
    experience_required: int = 0
    city: Optional[str] = None


class VacancyCreate(VacancyBase):
    requirements: Optional[List[VacancyRequirementCreate]] = []


class VacancyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    employment_type: Optional[str] = None
    experience_required: Optional[int] = None
    city: Optional[str] = None
    is_active: Optional[bool] = None
    requirements: Optional[List[VacancyRequirementCreate]] = None


class VacancyResponse(VacancyBase):
    id: int
    employer_id: int
    is_active: bool
    requirements: List[VacancyRequirementResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SkillCreate(BaseModel):
    name: str
    level: Optional[str] = None


class SkillResponse(SkillCreate):
    id: int

    class Config:
        from_attributes = True


class ExperienceCreate(BaseModel):
    company_name: str
    position: str
    description: Optional[str] = None
    start_date: datetime
    end_date: Optional[datetime] = None
    is_current: str = "false"


class ExperienceResponse(ExperienceCreate):
    id: int

    class Config:
        from_attributes = True


class EducationCreate(BaseModel):
    institution: str
    degree: Optional[str] = None
    field_of_study: Optional[str] = None
    start_year: Optional[int] = None
    end_year: Optional[int] = None


class EducationResponse(EducationCreate):
    id: int

    class Config:
        from_attributes = True


class ResumeBase(BaseModel):
    title: str
    summary: Optional[str] = None
    desired_position: Optional[str] = None
    desired_salary_min: Optional[int] = None
    desired_salary_max: Optional[int] = None
    experience_years: float = 0
    employment_type: Optional[str] = None


class ResumeCreate(ResumeBase):
    skills: Optional[List[SkillCreate]] = []
    experiences: Optional[List[ExperienceCreate]] = []
    education: Optional[List[EducationCreate]] = []


class ResumeUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    desired_position: Optional[str] = None
    desired_salary_min: Optional[int] = None
    desired_salary_max: Optional[int] = None
    experience_years: Optional[float] = None
    employment_type: Optional[str] = None
    skills: Optional[List[SkillCreate]] = None
    experiences: Optional[List[ExperienceCreate]] = None
    education: Optional[List[EducationCreate]] = None


class ResumeResponse(ResumeBase):
    id: int
    user_id: int
    skills: List[SkillResponse] = []
    experiences: List[ExperienceResponse] = []
    education: List[EducationResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

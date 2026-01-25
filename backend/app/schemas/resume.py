from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


# Enums для API
class RelocationReadiness(str, Enum):
    NOT_READY = "not_ready"
    READY = "ready"
    WANT_TO_RELOCATE = "want_to_relocate"


class BusinessTripReadiness(str, Enum):
    NEVER = "never"
    READY = "ready"
    SOMETIMES = "sometimes"


class Schedule(str, Enum):
    FULL_DAY = "full_day"
    SHIFT = "shift"
    FLEXIBLE = "flexible"
    REMOTE = "remote"
    FLY_IN_FLY_OUT = "fly_in_fly_out"


class LanguageLevel(str, Enum):
    A1 = "a1"
    A2 = "a2"
    B1 = "b1"
    B2 = "b2"
    C1 = "c1"
    C2 = "c2"
    NATIVE = "native"


# Skill schemas
class SkillCreate(BaseModel):
    name: str
    level: Optional[str] = None


class SkillResponse(SkillCreate):
    id: int

    class Config:
        from_attributes = True


# Language schemas
class LanguageCreate(BaseModel):
    name: str
    level: LanguageLevel


class LanguageResponse(LanguageCreate):
    id: int

    class Config:
        from_attributes = True


# Experience schemas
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


# Education schemas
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


# Resume schemas
class ResumeBase(BaseModel):
    title: str
    summary: Optional[str] = None
    desired_position: Optional[str] = None
    desired_salary_min: Optional[int] = None
    desired_salary_max: Optional[int] = None
    experience_years: float = 0
    employment_type: Optional[str] = None
    schedule: Optional[Schedule] = None
    relocation: Optional[RelocationReadiness] = RelocationReadiness.NOT_READY
    business_trips: Optional[BusinessTripReadiness] = BusinessTripReadiness.NEVER
    citizenship: Optional[str] = None
    work_permit: Optional[str] = None


class ResumeCreate(ResumeBase):
    skills: Optional[List[SkillCreate]] = []
    languages: Optional[List[LanguageCreate]] = []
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
    schedule: Optional[Schedule] = None
    relocation: Optional[RelocationReadiness] = None
    business_trips: Optional[BusinessTripReadiness] = None
    citizenship: Optional[str] = None
    work_permit: Optional[str] = None
    skills: Optional[List[SkillCreate]] = None
    languages: Optional[List[LanguageCreate]] = None
    experiences: Optional[List[ExperienceCreate]] = None
    education: Optional[List[EducationCreate]] = None


class ResumeResponse(ResumeBase):
    id: int
    user_id: int
    skills: List[SkillResponse] = []
    languages: List[LanguageResponse] = []
    experiences: List[ExperienceResponse] = []
    education: List[EducationResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

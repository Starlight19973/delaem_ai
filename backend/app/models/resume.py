from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, Boolean, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class RelocationReadiness(str, enum.Enum):
    NOT_READY = "not_ready"  # Не готов к переезду
    READY = "ready"  # Готов к переезду
    WANT_TO_RELOCATE = "want_to_relocate"  # Хочу переехать


class BusinessTripReadiness(str, enum.Enum):
    NEVER = "never"  # Не готов
    READY = "ready"  # Готов к командировкам
    SOMETIMES = "sometimes"  # Иногда


class Schedule(str, enum.Enum):
    FULL_DAY = "full_day"  # Полный день
    SHIFT = "shift"  # Сменный график
    FLEXIBLE = "flexible"  # Гибкий график
    REMOTE = "remote"  # Удалённая работа
    FLY_IN_FLY_OUT = "fly_in_fly_out"  # Вахтовый метод


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    title = Column(String(200), nullable=False)
    summary = Column(Text, nullable=True)  # О себе
    desired_position = Column(String(200), nullable=True)  # Желаемая должность
    desired_salary_min = Column(Integer, nullable=True)
    desired_salary_max = Column(Integer, nullable=True)
    experience_years = Column(Float, default=0)
    employment_type = Column(String(50), nullable=True)  # full_time, part_time, project, internship

    # Новые поля
    schedule = Column(SQLEnum(Schedule), nullable=True)  # График работы
    relocation = Column(SQLEnum(RelocationReadiness), default=RelocationReadiness.NOT_READY)
    business_trips = Column(SQLEnum(BusinessTripReadiness), default=BusinessTripReadiness.NEVER)
    citizenship = Column(String(100), nullable=True)  # Гражданство
    work_permit = Column(String(100), nullable=True)  # Разрешение на работу

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="resume")
    skills = relationship("Skill", back_populates="resume", cascade="all, delete-orphan")
    experiences = relationship("Experience", back_populates="resume", cascade="all, delete-orphan")
    education = relationship("Education", back_populates="resume", cascade="all, delete-orphan")
    languages = relationship("Language", back_populates="resume", cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    name = Column(String(100), nullable=False)
    level = Column(String(50), nullable=True)  # beginner, intermediate, advanced, expert

    resume = relationship("Resume", back_populates="skills")


class Experience(Base):
    __tablename__ = "experiences"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    company_name = Column(String(200), nullable=False)
    position = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)
    is_current = Column(String(10), default="false")

    resume = relationship("Resume", back_populates="experiences")


class Education(Base):
    __tablename__ = "education"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    institution = Column(String(300), nullable=False)
    degree = Column(String(200), nullable=True)  # Бакалавр, Магистр, Специалист и т.д.
    field_of_study = Column(String(200), nullable=True)  # Специальность
    start_year = Column(Integer, nullable=True)
    end_year = Column(Integer, nullable=True)

    resume = relationship("Resume", back_populates="education")


class LanguageLevel(str, enum.Enum):
    A1 = "a1"  # Начальный
    A2 = "a2"  # Элементарный
    B1 = "b1"  # Средний
    B2 = "b2"  # Выше среднего
    C1 = "c1"  # Продвинутый
    C2 = "c2"  # Владение в совершенстве
    NATIVE = "native"  # Родной


class Language(Base):
    __tablename__ = "languages"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    name = Column(String(100), nullable=False)  # Русский, Английский и т.д.
    level = Column(SQLEnum(LanguageLevel), nullable=False)

    resume = relationship("Resume", back_populates="languages")

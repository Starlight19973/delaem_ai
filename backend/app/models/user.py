from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class UserRole(str, enum.Enum):
    WORKER = "worker"
    EMPLOYER = "employer"
    ADMIN = "admin"


class Gender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)  # Отчество
    role = Column(SQLEnum(UserRole), default=UserRole.WORKER, nullable=False)
    avatar_url = Column(String(500), nullable=True)
    phone = Column(String(20), nullable=True)
    telegram = Column(String(100), nullable=True)
    max_nickname = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    birth_date = Column(DateTime, nullable=True)  # Дата рождения
    gender = Column(SQLEnum(Gender), nullable=True)  # Пол
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Company info for employers
    company_name = Column(String(200), nullable=True)
    company_description = Column(String(2000), nullable=True)
    company_website = Column(String(500), nullable=True)

    # Relationships
    resume = relationship("Resume", back_populates="user", uselist=False)
    vacancies = relationship("Vacancy", back_populates="employer")
    sent_matches = relationship("Match", foreign_keys="Match.sender_id", back_populates="sender")
    received_matches = relationship("Match", foreign_keys="Match.receiver_id", back_populates="receiver")

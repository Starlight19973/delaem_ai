from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Float, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class MatchStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vacancy_id = Column(Integer, ForeignKey("vacancies.id"), nullable=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=True)

    status = Column(SQLEnum(MatchStatus), default=MatchStatus.PENDING)
    sender_type = Column(String(20), nullable=False)  # worker or employer

    # AI compatibility score (will be filled by AI module later)
    compatibility_score = Column(Float, nullable=True)
    ai_analysis = Column(String(2000), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_matches")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_matches")
    conversation = relationship("Conversation", back_populates="match", uselist=False)

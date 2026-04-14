from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    nickname = Column(String(50), unique=True, index=True, nullable=False)
    school_name = Column(String(100), nullable=True)

    current_title = Column(String(100), default="입문자")
    current_border = Column(String(100), default="default_border.png")
    tier = Column(String(20), default="Bronze")
    points = Column(Integer, default=0)

    created_at = Column(DateTime, server_default=func.now())

    records = relationship("Record", back_populates="user", cascade="all, delete-orphan")


class PracticeText(Base):
    __tablename__ = "practice_texts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    language = Column(String(20), index=True, nullable=False)
    difficulty = Column(String(20), default="Normal")

    records = relationship("Record", back_populates="text", cascade="all, delete-orphan")


class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    typing_speed = Column(Integer, nullable=False)
    accuracy = Column(Float, nullable=False)
    duration = Column(Integer, nullable=True)       # 초 단위
    total_chars = Column(Integer, nullable=True)
    correct_chars = Column(Integer, nullable=True)
    mistake_count = Column(Integer, default=0)

    created_at = Column(DateTime, server_default=func.now())

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text_id = Column(Integer, ForeignKey("practice_texts.id"), nullable=False)

    user = relationship("User", back_populates="records")
    text = relationship("PracticeText", back_populates="records")
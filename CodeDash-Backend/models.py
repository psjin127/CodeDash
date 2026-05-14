from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Text,
    Float,
    Boolean,
    Date,
    UniqueConstraint,
)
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
    battle_rankings = relationship("BattleRanking", back_populates="user", cascade="all, delete-orphan")


class PracticeText(Base):
    __tablename__ = "practice_texts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    language = Column(String(20), index=True, nullable=False)
    difficulty = Column(String(20), default="Normal")

    is_ai_generated = Column(Boolean, default=False)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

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


class AIExplanation(Base):
    __tablename__ = "ai_explanations"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("records.id"), nullable=False, unique=True)

    summary = Column(Text, nullable=False)
    key_concepts = Column(Text, nullable=True)
    line_by_line = Column(Text, nullable=True)
    expected_output = Column(Text, nullable=True)
    feedback = Column(Text, nullable=True)

    created_at = Column(DateTime, server_default=func.now())

class AttendanceLog(Base):
        __tablename__ = "attendance_logs"

        id = Column(Integer, primary_key=True, index=True)
        user_id = Column(
            Integer,
            ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
    )
        attendance_date = Column(Date, nullable=False, index=True)

        base_reward = Column(Integer, default=20)
        streak_count = Column(Integer, default=1)
        bonus_reward = Column(Integer, default=0)
        total_reward = Column(Integer, default=20)

        created_at = Column(DateTime, server_default=func.now())

        __table_args__ = (
            UniqueConstraint("user_id", "attendance_date", name="uq_user_attendance_date"),
    )


class DailyQuest(Base):
    __tablename__ = "daily_quests"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)

    condition_type = Column(String(50), nullable=False)
    condition_language = Column(String(30), nullable=True)
    condition_difficulty = Column(String(30), nullable=True)
    condition_value = Column(Integer, nullable=True)

    target_value = Column(Integer, default=1)
    reward_points = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime, server_default=func.now())


class UserDailyQuest(Base):
    __tablename__ = "user_daily_quests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    quest_id = Column(
        Integer,
        ForeignKey("daily_quests.id", ondelete="CASCADE"),
        nullable=False,
    )
    quest_date = Column(Date, nullable=False, index=True)

    progress = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    reward_claimed = Column(Boolean, default=False)

    created_at = Column(DateTime, server_default=func.now())

    quest = relationship("DailyQuest")

    __table_args__ = (
        UniqueConstraint("user_id", "quest_id", "quest_date", name="uq_user_daily_quest"),
    )


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)

    condition_type = Column(String(50), nullable=False)
    condition_value = Column(Integer, nullable=False)

    reward_points = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime, server_default=func.now())


class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    achievement_id = Column(
        Integer,
        ForeignKey("achievements.id", ondelete="CASCADE"),
        nullable=False,
    )

    completed = Column(Boolean, default=False)
    reward_claimed = Column(Boolean, default=False)
    achieved_at = Column(DateTime, nullable=True)

    achievement = relationship("Achievement")

    __table_args__ = (
        UniqueConstraint("user_id", "achievement_id", name="uq_user_achievement"),
    )


class BattleRanking(Base):
    """랭킹 모드 도전 결과 1건 (단계 5-3)
    매 도전마다 새 row 삽입 → 정렬 시 botsKilled desc → peakWpm desc
    한 사용자가 여러 번 도전하면 모두 저장되고 TOP 10 정렬에서 자동으로 최고만 노출됨
    user_id ON DELETE CASCADE: 회원 탈퇴 시 그 사람 랭킹 모두 삭제
    """
    __tablename__ = "battle_rankings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # 등록 시 사용자가 입력한 닉네임 (User.nickname과 별개 — 닉네임 변경해도 과거 기록 유지)
    # 프론트엔드에서 1~6자 한글/영문/숫자 검증 (백엔드는 단순 길이 제한)
    nickname = Column(String(20), nullable=False)

    # 도전 메타
    language = Column(String(20), index=True, nullable=False)   # 'C' | 'Python' | 'Java'

    # 통계 (랭킹 정렬 기준)
    bots_killed = Column(Integer, nullable=False, default=0)
    peak_combo = Column(Integer, nullable=False, default=0)
    peak_wpm = Column(Integer, nullable=False, default=0)
    total_keystrokes = Column(Integer, nullable=False, default=0)
    accuracy = Column(Float, nullable=False, default=0)
    duration = Column(Integer, nullable=False, default=0)       # 초 단위

    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="battle_rankings")
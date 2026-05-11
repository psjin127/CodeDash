from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List, Literal
from datetime import datetime


# -------------------------
# Authentication / User
# -------------------------

class UserCreate(BaseModel):
    username: str
    password: str
    email: EmailStr
    nickname: str
    school_name: Optional[str] = None


class Token(BaseModel):
    access_token: str
    token_type: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    nickname: str
    school_name: Optional[str] = None
    current_title: str
    current_border: str
    tier: str
    points: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# -------------------------
# Practice Text
# -------------------------

class PracticeTextCreate(BaseModel):
    title: str
    content: str
    language: str
    difficulty: Optional[str] = "Normal"


class PracticeTextSummary(BaseModel):
    id: int
    title: str
    language: str
    difficulty: str

    model_config = ConfigDict(from_attributes=True)


class PracticeTextResponse(BaseModel):
    id: int
    title: str
    content: str
    language: str
    difficulty: str

    model_config = ConfigDict(from_attributes=True)


# -------------------------
# Record
# -------------------------

class RecordCreate(BaseModel):
    text_id: int
    typing_speed: int
    accuracy: float
    duration: Optional[int] = None
    total_chars: Optional[int] = None
    correct_chars: Optional[int] = None
    mistake_count: Optional[int] = 0


class RecordResponse(BaseModel):
    id: int
    typing_speed: int
    accuracy: float
    duration: Optional[int] = None
    total_chars: Optional[int] = None
    correct_chars: Optional[int] = None
    mistake_count: int
    created_at: datetime
    user_id: int
    text_id: int

    model_config = ConfigDict(from_attributes=True)


class RecordDetailResponse(BaseModel):
    id: int
    typing_speed: int
    accuracy: float
    duration: Optional[int] = None
    total_chars: Optional[int] = None
    correct_chars: Optional[int] = None
    mistake_count: int
    created_at: datetime
    text: PracticeTextResponse

    model_config = ConfigDict(from_attributes=True)


class RecordStatsResponse(BaseModel):
    total_records: int
    avg_typing_speed: float
    avg_accuracy: float
    best_typing_speed: int
    best_accuracy: float

# -------------------------
# Gemini AI
# -------------------------

class CodeExplanationRequest(BaseModel):
    record_id: int

class CodeExplanationResponse(BaseModel):
    summary: str
    key_concepts: List[str]
    line_by_line: List[str]
    expected_output: Optional[str] = None
    feedback: str


class CustomPracticeRequest(BaseModel):
    language: str
    difficulty: Literal["Easy", "Normal", "Hard"] = "Normal"
    topic: Optional[str] = None


class CustomPracticeResponse(BaseModel):
    id: int
    title: str
    content: str
    language: str
    difficulty: str
    reason: str
    goal: str


class AIPracticeTextSummary(BaseModel):
    id: int
    title: str
    language: str
    difficulty: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# -------------------------
# Battle Ranking (단계 5-3)
# -------------------------

class BattleRankingCreate(BaseModel):
    """랭킹 등록 요청 (POST /battle/rankings) — JWT 인증 필요
    user_id는 토큰에서 추출하므로 요청 바디에 포함 X
    닉네임: 프론트엔드에서 정규식 검증 (1~6자, 한글/영문/숫자)
    """
    nickname: str
    language: str

    bots_killed: int = 0
    peak_combo: int = 0
    peak_wpm: int = 0
    total_keystrokes: int = 0
    accuracy: float = 0
    duration: int = 0


class BattleRankingResponse(BaseModel):
    """랭킹 조회 응답 (GET /battle/rankings) — TOP N 리스트 항목"""
    id: int
    nickname: str
    language: str
    bots_killed: int
    peak_combo: int
    peak_wpm: int
    total_keystrokes: int
    accuracy: float
    duration: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
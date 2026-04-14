from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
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
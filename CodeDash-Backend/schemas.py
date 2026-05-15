from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List, Literal
from datetime import date, datetime


# -------------------------
# Authentication / User
# -------------------------

class UserCreate(BaseModel):
    username: str
    password: str
    email: EmailStr
    nickname: str
    school_name: Optional[str] = None

class LoginAttendanceResponse(BaseModel):
    checked: bool
    already_checked: bool
    total_reward: int
    streak_count: int
    bonus_reward: int = 0
    current_points: int


class Token(BaseModel):
    access_token: str
    token_type: str
    attendance: Optional[LoginAttendanceResponse] = None
    points: Optional[int] = None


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
    content: str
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
# Attendance / Daily Quest / Achievement
# -------------------------

class AttendanceResponse(BaseModel):
    id: int
    attendance_date: date
    base_reward: int
    streak_count: int
    bonus_reward: int
    total_reward: int
    current_points: int
    already_checked: bool

    model_config = ConfigDict(from_attributes=True)


class MyAttendanceSummaryResponse(BaseModel):
    current_streak: int
    last_attendance_date: Optional[date]
    total_attendance_days: int
    next_bonus_day: Optional[int]
    next_bonus_reward: Optional[int]


class UserDailyQuestResponse(BaseModel):
    id: int
    quest_id: int
    code: str
    title: str
    description: str
    progress: int
    target_value: int
    completed: bool
    reward_claimed: bool
    reward_points: int

    model_config = ConfigDict(from_attributes=True)


class ClaimDailyQuestResponse(BaseModel):
    message: str
    reward_points: int
    current_points: int


class UserAchievementResponse(BaseModel):
    id: Optional[int]
    achievement_id: int
    code: str
    title: str
    description: str
    condition_type: str
    condition_value: int
    reward_points: int
    completed: bool
    reward_claimed: bool
    achieved_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)


class ClaimAchievementResponse(BaseModel):
    message: str
    reward_points: int
    current_points: int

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


# -------------------------
# My Battle Stats / Rankings / Recent (단계 5-4 — 마이페이지 배틀 섹션)
# -------------------------

class MyBattleStatsResponse(BaseModel):
    """본인 배틀 통계 4종 — GET /battle/my-stats"""
    total_challenges: int      # 총 도전 횟수
    max_bots_defeated: int     # 최고 처치 봇 수
    max_combo: int             # 최고 콤보
    max_wpm: int               # 최고 WPM


class MyLanguageRankingResponse(BaseModel):
    """언어별 본인 순위 — GET /battle/my-rankings 응답 배열 항목
    도전 안 한 언어는 my_rank=None, percentile=None, best_*=0
    """
    language: str
    my_rank: Optional[int] = None
    total_players: int                     # 해당 언어 도전한 distinct user 수
    percentile: Optional[float] = None      # 상위 N% (소수 1자리)
    best_bots_defeated: int
    best_wpm: int
    best_combo: int


class MyRecentRankingResponse(BaseModel):
    """본인 최근 도전 1건 — GET /battle/my-recent 응답 배열 항목
    is_personal_best: 해당 언어에서 본인 최고 bots_defeated와 일치하면 true
    """
    id: int
    language: str
    bots_defeated: int
    peak_wpm: int
    peak_combo: int
    created_at: datetime
    is_personal_best: bool
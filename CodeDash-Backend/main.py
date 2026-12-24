import os
import json
import random
from datetime import date, datetime, timedelta, timezone
from dotenv import load_dotenv
from google import genai
from google.genai import types

from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy import distinct, func, or_, and_
from sqlalchemy.orm import Session
from pathlib import Path

import models
import schemas
from database import engine, SessionLocal
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY가 설정되지 않았습니다.")

app = FastAPI(
    title="CodeDash API",
    description="CodeDash 1차 구현용 백엔드 API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 보안 설정
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

load_dotenv(Path(__file__).resolve().parent / ".env")

SECRET_KEY = os.environ["SECRET_KEY"]
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 600

KST = timezone(timedelta(hours=9))


def load_practice_data():
    with open("practice_data.json", "r", encoding="utf-8") as f:
        return json.load(f)


def serialize_practice_text(text: models.PracticeText):
    return {
        "id": text.id,
        "title": text.title,
        "content": text.content,
        "language": text.language,
        "difficulty": text.difficulty,
    }


def find_json_practice_text(text_id: int):
    try:
        texts = load_practice_data()
    except FileNotFoundError:
        return None

    for text in texts:
        try:
            if int(text.get("id")) == int(text_id):
                return text
        except (TypeError, ValueError):
            continue

    return None


def ensure_practice_text_exists(text_id: int, db: Session):
    """
    records 테이블은 PracticeText를 기준으로 동작한다.
    기본 예제가 practice_data.json에만 있는 경우, 기록 저장/AI 해설을 위해
    해당 예제를 DB에도 1회 동기화한다.
    """
    db_text = db.query(models.PracticeText).filter(
        models.PracticeText.id == int(text_id)
    ).first()

    if db_text:
        return db_text

    json_text = find_json_practice_text(text_id)

    if not json_text:
        return None

    db_text = models.PracticeText(
        id=int(json_text.get("id")),
        title=json_text.get("title", "연습 문제"),
        content=json_text.get("content", ""),
        language=json_text.get("language", "Unknown"),
        difficulty=json_text.get("difficulty", "Normal"),
    )

    try:
        db.add(db_text)
        db.commit()
        db.refresh(db_text)
        return db_text
    except Exception:
        db.rollback()
        return db.query(models.PracticeText).filter(
            models.PracticeText.id == int(text_id)
        ).first()


def get_kst_today() -> date:
    return datetime.now(KST).date()

# -------------------------
# DB 세션
# -------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------------
# 인증 관련 함수
# -------------------------
def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()

    expire = datetime.utcnow() + (
        expires_delta if expires_delta else timedelta(minutes=15)
    )
    to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="로그인이 필요한 서비스입니다.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception

    return user

def process_attendance_on_login(user: models.User, db: Session):
    today = get_kst_today()
    yesterday = today - timedelta(days=1)

    existing = db.query(models.AttendanceLog).filter(
        models.AttendanceLog.user_id == user.id,
        models.AttendanceLog.attendance_date == today,
    ).first()

    if existing:
        return {
            "checked": False,
            "already_checked": True,
            "total_reward": 0,
            "streak_count": existing.streak_count,
            "bonus_reward": existing.bonus_reward,
            "current_points": user.points,
        }

    yesterday_log = db.query(models.AttendanceLog).filter(
        models.AttendanceLog.user_id == user.id,
        models.AttendanceLog.attendance_date == yesterday,
    ).first()

    streak_count = yesterday_log.streak_count + 1 if yesterday_log else 1

    base_reward = 20
    bonus_reward = 0

    if streak_count == 7:
        bonus_reward = 100
    elif streak_count == 14:
        bonus_reward = 250
    elif streak_count == 30:
        bonus_reward = 700

    total_reward = base_reward + bonus_reward

    attendance = models.AttendanceLog(
        user_id=user.id,
        attendance_date=today,
        base_reward=base_reward,
        streak_count=streak_count,
        bonus_reward=bonus_reward,
        total_reward=total_reward,
    )

    user.points += total_reward

    db.add(attendance)
    db.add(user)
    db.commit()
    db.refresh(user)
    db.refresh(attendance)

    return {
        "checked": True,
        "already_checked": False,
        "total_reward": total_reward,
        "streak_count": streak_count,
        "bonus_reward": bonus_reward,
        "current_points": user.points,
    }

def seed_daily_quests(db: Session):
    quests = [
        {
            "code": "practice_once",
            "title": "오늘의 연습 시작",
            "description": "연습모드를 아무 문제나 1회 완료하세요.",
            "condition_type": "practice_complete",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 1,
            "reward_points": 20,
        },
        {
            "code": "practice_three_times",
            "title": "연습 3회 완료",
            "description": "연습모드를 총 3회 완료하세요.",
            "condition_type": "practice_complete",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 3,
            "reward_points": 50,
        },
        {
            "code": "practice_c_once",
            "title": "C언어 연습 완료",
            "description": "C언어 연습 문제를 1회 완료하세요.",
            "condition_type": "practice_language",
            "condition_language": "C",
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 1,
            "reward_points": 30,
        },
        {
            "code": "practice_c_hard",
            "title": "C언어 Hard 도전",
            "description": "C언어 Hard 난이도 연습을 1회 완료하세요.",
            "condition_type": "practice_difficulty",
            "condition_language": "C",
            "condition_difficulty": "Hard",
            "condition_value": None,
            "target_value": 1,
            "reward_points": 40,
        },
        {
            "code": "practice_python_once",
            "title": "Python 연습 완료",
            "description": "Python 연습 문제를 1회 완료하세요.",
            "condition_type": "practice_language",
            "condition_language": "Python",
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 1,
            "reward_points": 30,
        },
        {
            "code": "practice_java_once",
            "title": "Java 연습 완료",
            "description": "Java 연습 문제를 1회 완료하세요.",
            "condition_type": "practice_language",
            "condition_language": "Java",
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 1,
            "reward_points": 30,
        },
        {
            "code": "accuracy_90",
            "title": "정확한 타자",
            "description": "정확도 90% 이상으로 연습을 1회 완료하세요.",
            "condition_type": "practice_accuracy",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": 90,
            "target_value": 1,
            "reward_points": 40,
        },
        {
            "code": "accuracy_100",
            "title": "완벽한 입력",
            "description": "정확도 100%로 연습을 1회 완료하세요.",
            "condition_type": "practice_accuracy",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": 100,
            "target_value": 1,
            "reward_points": 70,
        },
        {
            "code": "wpm_50",
            "title": "빠른 손가락",
            "description": "WPM 50 이상으로 연습을 1회 완료하세요.",
            "condition_type": "practice_wpm",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": 50,
            "target_value": 1,
            "reward_points": 40,
        },
        {
            "code": "battle_ranking_play",
            "title": "랭킹 도전",
            "description": "랭킹모드를 1회 플레이하고 기록을 등록하세요.",
            "condition_type": "battle_ranking_play",
            "condition_language": None,
            "condition_difficulty": None,
            "condition_value": None,
            "target_value": 1,
            "reward_points": 60,
        },
    ]

    for quest_data in quests:
        existing = db.query(models.DailyQuest).filter(
            models.DailyQuest.code == quest_data["code"]
        ).first()

        if existing:
            continue

        db.add(models.DailyQuest(**quest_data))

    db.commit()

def seed_achievements(db: Session):
    achievements = [
        {
            "code": "first_practice",
            "title": "첫 연습 완료",
            "description": "연습모드를 처음으로 완료했습니다.",
            "condition_type": "total_records",
            "condition_value": 1,
            "reward_points": 50,
        },
        {
            "code": "accuracy_100_once",
            "title": "완벽한 입력",
            "description": "정확도 100%로 연습모드를 완료했습니다.",
            "condition_type": "accuracy_100_count",
            "condition_value": 1,
            "reward_points": 100,
        },
        {
            "code": "accuracy_100_ten",
            "title": "정확도의 장인",
            "description": "정확도 100% 연습을 10회 달성했습니다.",
            "condition_type": "accuracy_100_count",
            "condition_value": 10,
            "reward_points": 300,
        },
        {
            "code": "wpm_100",
            "title": "빠른 타자",
            "description": "WPM 100 이상을 달성했습니다.",
            "condition_type": "best_wpm",
            "condition_value": 100,
            "reward_points": 100,
        },
        {
            "code": "wpm_150",
            "title": "속도의 달인",
            "description": "WPM 150 이상을 달성했습니다.",
            "condition_type": "best_wpm",
            "condition_value": 150,
            "reward_points": 300,
        },
        {
            "code": "wpm_200",
            "title": "인간 컴파일러",
            "description": "WPM 200 이상을 달성했습니다.",
            "condition_type": "best_wpm",
            "condition_value": 200,
            "reward_points": 700,
        },
        {
            "code": "first_battle_ranking",
            "title": "첫 랭킹 도전",
            "description": "랭킹모드 기록을 처음으로 등록했습니다.",
            "condition_type": "battle_ranking_count",
            "condition_value": 1,
            "reward_points": 100,
        },
        {
            "code": "battle_10_kills",
            "title": "배틀 마스터",
            "description": "랭킹모드에서 봇 10마리 이상 처치 기록을 달성했습니다.",
            "condition_type": "best_bots_killed",
            "condition_value": 10,
            "reward_points": 500,
        },
    ]

    for achievement_data in achievements:
        existing = db.query(models.Achievement).filter(
            models.Achievement.code == achievement_data["code"]
        ).first()

        if existing:
            continue

        db.add(models.Achievement(**achievement_data))

    db.commit()

def build_user_daily_quest_response(row: models.UserDailyQuest):
    quest = row.quest

    return {
        "id": row.id,
        "quest_id": quest.id,
        "code": quest.code,
        "title": quest.title,
        "description": quest.description,
        "progress": row.progress,
        "target_value": quest.target_value,
        "completed": row.completed,
        "reward_claimed": row.reward_claimed,
        "reward_points": quest.reward_points,
    }


def ensure_today_daily_quests(user_id: int, db: Session):
    today = get_kst_today()

    existing = (
        db.query(models.UserDailyQuest)
        .filter(
            models.UserDailyQuest.user_id == user_id,
            models.UserDailyQuest.quest_date == today,
        )
        .all()
    )

    if existing:
        return existing

    active_quests = (
        db.query(models.DailyQuest)
        .filter(models.DailyQuest.is_active == True)
        .all()
    )

    if not active_quests:
        return []

    selected_quests = random.sample(active_quests, k=min(3, len(active_quests)))

    created_rows = []

    for quest in selected_quests:
        row = models.UserDailyQuest(
            user_id=user_id,
            quest_id=quest.id,
            quest_date=today,
            progress=0,
            completed=False,
            reward_claimed=False,
        )

        db.add(row)
        created_rows.append(row)

    db.commit()

    for row in created_rows:
        db.refresh(row)

    return created_rows


def increase_daily_quest_progress(row: models.UserDailyQuest, db: Session):
    if row.completed:
        return

    target = row.quest.target_value

    row.progress = min(row.progress + 1, target)

    if row.progress >= target:
        row.completed = True

    db.add(row)

def update_daily_quests_on_record(
    user_id: int,
    record: models.Record,
    db: Session,
):
    today_rows = ensure_today_daily_quests(user_id, db)

    practice_text = db.query(models.PracticeText).filter(
        models.PracticeText.id == record.text_id
    ).first()

    if not practice_text:
        return

    for row in today_rows:
        quest = row.quest

        if row.completed:
            continue

        matched = False

        if quest.condition_type == "practice_complete":
            matched = True

        elif quest.condition_type == "practice_language":
            matched = practice_text.language == quest.condition_language

        elif quest.condition_type == "practice_difficulty":
            matched = (
                practice_text.language == quest.condition_language
                and practice_text.difficulty == quest.condition_difficulty
            )

        elif quest.condition_type == "practice_accuracy":
            matched = record.accuracy >= quest.condition_value

        elif quest.condition_type == "practice_wpm":
            matched = record.typing_speed >= quest.condition_value

        if matched:
            increase_daily_quest_progress(row, db)

    db.commit()

def update_daily_quests_on_battle_ranking(user_id: int, db: Session):
    today_rows = ensure_today_daily_quests(user_id, db)

    for row in today_rows:
        quest = row.quest

        if row.completed:
            continue

        if quest.condition_type == "battle_ranking_play":
            increase_daily_quest_progress(row, db)

    db.commit()

def complete_achievement_if_needed(
    user_id: int,
    achievement: models.Achievement,
    db: Session,
):
    existing = (
        db.query(models.UserAchievement)
        .filter(
            models.UserAchievement.user_id == user_id,
            models.UserAchievement.achievement_id == achievement.id,
        )
        .first()
    )

    if existing:
        if not existing.completed:
            existing.completed = True
            existing.achieved_at = datetime.now(KST)
            db.add(existing)
        return

    user_achievement = models.UserAchievement(
        user_id=user_id,
        achievement_id=achievement.id,
        completed=True,
        reward_claimed=False,
        achieved_at=datetime.now(KST),
    )

    db.add(user_achievement)

def check_achievements_on_record(
    user_id: int,
    record: models.Record,
    db: Session,
):
    achievements = db.query(models.Achievement).filter(
        models.Achievement.is_active == True
    ).all()

    total_records = db.query(func.count(models.Record.id)).filter(
        models.Record.user_id == user_id
    ).scalar() or 0

    best_wpm = db.query(func.max(models.Record.typing_speed)).filter(
        models.Record.user_id == user_id
    ).scalar() or 0

    accuracy_100_count = db.query(func.count(models.Record.id)).filter(
        models.Record.user_id == user_id,
        models.Record.accuracy >= 100,
    ).scalar() or 0

    for achievement in achievements:
        matched = False

        if achievement.condition_type == "total_records":
            matched = total_records >= achievement.condition_value

        elif achievement.condition_type == "best_wpm":
            matched = best_wpm >= achievement.condition_value

        elif achievement.condition_type == "accuracy_100_count":
            matched = accuracy_100_count >= achievement.condition_value

        if matched:
            complete_achievement_if_needed(user_id, achievement, db)

    db.commit()

def check_achievements_on_battle_ranking(
    user_id: int,
    ranking: models.BattleRanking,
    db: Session,
):
    achievements = db.query(models.Achievement).filter(
        models.Achievement.is_active == True
    ).all()

    battle_ranking_count = db.query(func.count(models.BattleRanking.id)).filter(
        models.BattleRanking.user_id == user_id
    ).scalar() or 0

    best_bots_killed = db.query(func.max(models.BattleRanking.bots_killed)).filter(
        models.BattleRanking.user_id == user_id
    ).scalar() or 0

    for achievement in achievements:
        matched = False

        if achievement.condition_type == "battle_ranking_count":
            matched = battle_ranking_count >= achievement.condition_value

        elif achievement.condition_type == "best_bots_killed":
            matched = best_bots_killed >= achievement.condition_value

        if matched:
            complete_achievement_if_needed(user_id, achievement, db)

    db.commit()



def safe_json_parse(text: str):
    if not text:
        raise ValueError("Gemini 응답이 비어 있습니다.")

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        cleaned = text.strip()

        if cleaned.startswith("```json"):
            cleaned = cleaned.replace("```json", "").replace("```", "").strip()
        elif cleaned.startswith("```"):
            cleaned = cleaned.replace("```", "").strip()

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            start = cleaned.find("{")
            end = cleaned.rfind("}")

            if start != -1 and end != -1 and start < end:
                json_text = cleaned[start : end + 1]
                return json.loads(json_text)

            raise

def generate_code_explanation_with_gemini(
    title: str,
    content: str,
    language: str,
    difficulty: str,
    typing_speed: int,
    accuracy: float,
    mistake_count: int,
    duration: int | None,
):
    if not GEMINI_API_KEY:
        raise Exception("GEMINI_API_KEY가 설정되지 않았습니다.")

    prompt = f"""
너는 CodeDash의 코드 타자 연습 결과를 설명하는 AI 튜터야.

아래 사용자가 연습한 코드와 타자 기록을 바탕으로 코드 해설을 생성해라.

[사용자 타자 기록]
- 타자 속도: {typing_speed} WPM
- 정확도: {accuracy}%
- 실수 개수: {mistake_count}
- 소요 시간: {duration}초

[코드 정보]
- 제목: {title}
- 언어: {language}
- 난이도: {difficulty}

[코드]
{content}

[작성 규칙]
1. 대학생 초보 개발자가 이해할 수 있도록 쉽게 설명해라.
2. 코드 전체가 무엇을 하는지 먼저 설명해라.
3. 중요한 문법을 배열로 정리해라.
4. 줄별 설명을 배열로 작성해라.
5. 예상 실행 결과를 작성해라. 명확하지 않으면 null로 작성해라.
6. 타자 속도, 정확도, 실수 개수를 바탕으로 짧은 피드백을 작성해라.
7. 반드시 JSON 객체 하나만 반환해라.
8. 마크다운 코드블록은 절대 사용하지 마라.

반환 JSON 형식:
{{
  "summary": "코드 전체 설명",
  "key_concepts": ["중요 문법1", "중요 문법2"],
  "line_by_line": ["1번째 줄 설명", "2번째 줄 설명"],
  "expected_output": "예상 실행 결과 또는 null",
  "feedback": "사용자의 타자 기록을 바탕으로 한 짧은 피드백"
}}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        ),
    )

    print("Gemini raw response:", response.text)

    result = safe_json_parse(response.text)

    key_concepts = result.get("key_concepts", [])
    if not isinstance(key_concepts, list):
        key_concepts = [str(key_concepts)]

    line_by_line = result.get("line_by_line", [])
    if not isinstance(line_by_line, list):
        line_by_line = [str(line_by_line)]

    return {
        "summary": str(result.get("summary", "")),
        "key_concepts": [str(item) for item in key_concepts],
        "line_by_line": [str(item) for item in line_by_line],
        "expected_output": result.get("expected_output"),
        "feedback": str(result.get("feedback", "")),
    }


def generate_custom_practice_with_gemini(
    language: str,
    difficulty: str,
    topic: str | None,
    avg_typing_speed: float,
    avg_accuracy: float,
    avg_mistake_count: float,
    total_records: int,
):
    if not GEMINI_API_KEY:
        raise Exception("GEMINI_API_KEY가 설정되지 않았습니다.")

    prompt = f"""
너는 코드 타자 연습 서비스를 위한 맞춤형 코드 생성 AI야.
아래 사용자의 기록을 참고해서 타자 연습에 적합한 코드를 생성해줘.

[사용자 기록]
- 총 연습 횟수: {total_records}
- 평균 타자 속도: {avg_typing_speed} WPM
- 평균 정확도: {avg_accuracy}%
- 평균 실수 개수: {avg_mistake_count}

[요청 조건]
- 언어: {language}
- 난이도: {difficulty}
- 주제: {topic or "자유 주제"}

[생성 조건]
1. Easy는 3~6줄 정도로 작성할 것
2. Normal은 6~12줄 정도로 작성할 것
3. Hard는 12~20줄 정도로 작성할 것
4. 외부 라이브러리는 사용하지 말 것
5. 파일 삭제, 시스템 명령어, 네트워크 요청, 위험한 코드는 작성하지 말 것
6. 실행 가능한 코드로 작성할 것
7. 코드 타자 연습에 적합하게 작성할 것
8. 반드시 JSON 객체 하나만 반환할 것
9. 마크다운 코드블록은 절대 사용하지 말 것

반환 JSON 형식:
{{
  "title": "코드 제목",
  "content": "생성된 코드",
  "language": "{language}",
  "difficulty": "{difficulty}",
  "reason": "이 코드를 추천한 이유",
  "goal": "이 코드로 연습할 수 있는 목표"
}}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        ),
    )

    print("Gemini custom raw response:", response.text)

    result = safe_json_parse(response.text)

    return {
        "title": str(result.get("title", "AI 맞춤형 연습 코드")),
        "content": str(result.get("content", "")),
        "language": str(result.get("language", language)),
        "difficulty": str(result.get("difficulty", difficulty)),
        "reason": str(result.get("reason", "사용자의 기록을 바탕으로 생성된 코드입니다.")),
        "goal": str(result.get("goal", "정확도와 속도를 함께 향상하는 것이 목표입니다.")),
    }


# -------------------------
# 기본 확인용 API
# -------------------------
@app.get("/", tags=["Test"])
def read_root():
    return {"message": "CodeDash backend is running."}


@app.get("/health")
def health_check():
    return {"status": "ok"}


# -------------------------
# Authentication
# -------------------------
@app.post("/signup", response_model=schemas.UserResponse, tags=["Authentication"])
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(
        models.User.username == user.username
    ).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="이미 존재하는 아이디입니다.")

    existing_email = db.query(models.User).filter(
        models.User.email == user.email
    ).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="이미 존재하는 이메일입니다.")

    existing_nickname = db.query(models.User).filter(
        models.User.nickname == user.nickname
    ).first()
    if existing_nickname:
        raise HTTPException(status_code=400, detail="이미 존재하는 닉네임입니다.")

    hashed_password = pwd_context.hash(user.password)

    db_user = models.User(
        username=user.username,
        password_hash=hashed_password,
        email=user.email,
        nickname=user.nickname,
        school_name=user.school_name
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user


@app.post("/login", response_model=schemas.Token, tags=["Authentication"])
def login(
    user_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.username == user_data.username
    ).first()

    if not user or not pwd_context.verify(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 잘못되었습니다."
        )

    attendance_result = process_attendance_on_login(user, db)

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "attendance": attendance_result,
        "points": user.points,
    }

# -------------------------
# User
# -------------------------
@app.get("/users/me", response_model=schemas.UserResponse, tags=["User"])
def read_user_profile(current_user: models.User = Depends(get_current_user)):
    return current_user


# -------------------------
# Practice Text
# -------------------------
@app.post("/texts", response_model=schemas.PracticeTextResponse, tags=["Practice"])
def create_practice_text(
    text: schemas.PracticeTextCreate,
    db: Session = Depends(get_db)
):
    db_text = models.PracticeText(**text.model_dump())
    db.add(db_text)
    db.commit()
    db.refresh(db_text)

    return db_text


@app.get("/texts", tags=["Practice"])
def get_texts(
    language: str = Query(None),
    difficulty: str = Query(None),
    mode: str = Query(None),
    db: Session = Depends(get_db)
):
    # 1. 기존 practice_data.json 예제 불러오기
    try:
        json_texts = load_practice_data()
    except FileNotFoundError:
        json_texts = []

    # 2. DB에 저장된 예제 불러오기
    db_texts = (
        db.query(models.PracticeText)
        .order_by(models.PracticeText.id.asc())
        .all()
    )

    # 3. JSON 예제 + DB 예제 합치기
    #    같은 id가 있으면 DB 데이터를 우선한다.
    merged_map = {}

    for text in json_texts:
        try:
            merged_map[int(text.get("id"))] = {
                "id": int(text.get("id")),
                "title": text.get("title", "연습 문제"),
                "content": text.get("content", ""),
                "language": text.get("language", "Unknown"),
                "difficulty": text.get("difficulty", "Normal"),
            }
        except (TypeError, ValueError):
            continue

    for text in db_texts:
        merged_map[int(text.id)] = serialize_practice_text(text)

    filtered = list(merged_map.values())

    if language:
        filtered = [
            text for text in filtered
            if text.get("language", "").lower() == language.lower()
        ]

    if difficulty:
        filtered = [
            text for text in filtered
            if text.get("difficulty", "").lower() == difficulty.lower()
        ]

    if mode:
        mode_value = mode.lower()

        if mode_value == "long":
            filtered = [
                text for text in filtered
                if "long" in text.get("title", "").lower()
                and text.get("language", "").lower() != "symbol"
            ]

        elif mode_value == "short":
            filtered = [
                text for text in filtered
                if "long" not in text.get("title", "").lower()
                and text.get("language", "").lower() != "symbol"
            ]

        elif mode_value in ["symbol", "special"]:
            filtered = [
                text for text in filtered
                if text.get("language", "").lower() == "symbol"
            ]

        elif mode_value in ["ai", "custom"]:
            db_ids = {int(text.id) for text in db_texts}
            filtered = [
                text for text in filtered
                if int(text.get("id")) in db_ids
            ]

    return sorted(filtered, key=lambda item: int(item.get("id", 0)))


@app.get("/texts/{text_id}", tags=["Practice"])
def get_text_detail(
    text_id: int,
    db: Session = Depends(get_db)
):
    # 1. DB에서 먼저 찾기
    db_text = db.query(models.PracticeText).filter(
        models.PracticeText.id == int(text_id)
    ).first()

    if db_text:
        return serialize_practice_text(db_text)

    # 2. DB에 없으면 기존 practice_data.json에서 찾기
    json_text = find_json_practice_text(text_id)

    if json_text:
        return json_text

    raise HTTPException(status_code=404, detail="해당 예문을 찾을 수 없습니다.")

# -------------------------
# Record
# -------------------------
@app.post("/records", tags=["Record"])
def create_record(
    record: dict,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    print("받은 데이터:", record)

    text_id = record.get("text_id")

    if text_id is None:
        raise HTTPException(status_code=400, detail="text_id가 필요합니다.")

    practice_text = ensure_practice_text_exists(int(text_id), db)

    if not practice_text:
        raise HTTPException(status_code=404, detail="연습 텍스트를 찾을 수 없습니다.")

    db_record = models.Record(
        user_id=current_user.id,
        text_id=practice_text.id,
        typing_speed=int(record.get("typing_speed", 0) or 0),
        accuracy=float(record.get("accuracy", 0) or 0),
        duration=int(record.get("duration", 0) or 0),
        total_chars=int(record.get("total_chars", 0) or 0),
        correct_chars=int(record.get("correct_chars", 0) or 0),
        mistake_count=int(record.get("mistake_count", 0) or 0),
    )

    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    update_daily_quests_on_record(current_user.id, db_record, db)
    check_achievements_on_record(current_user.id, db_record, db)

    return {
        "id": db_record.id,
        "text_id": db_record.text_id,
        "typing_speed": db_record.typing_speed,
        "accuracy": db_record.accuracy,
        "duration": db_record.duration,
        "total_chars": db_record.total_chars,
        "correct_chars": db_record.correct_chars,
        "mistake_count": db_record.mistake_count,
        "created_at": db_record.created_at,
        "user_id": db_record.user_id,
    }


@app.get("/records/me", response_model=list[schemas.RecordResponse], tags=["Record"])
def get_my_records(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    records = (
        db.query(models.Record)
        .filter(models.Record.user_id == current_user.id)
        .order_by(models.Record.created_at.desc())
        .all()
    )

    return records


@app.get("/records/{record_id}", response_model=schemas.RecordDetailResponse, tags=["Record"])
def get_record_detail(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    record = (
        db.query(models.Record)
        .filter(
            models.Record.id == record_id,
            models.Record.user_id == current_user.id
        )
        .first()
    )

    if not record:
        raise HTTPException(status_code=404, detail="기록을 찾을 수 없습니다.")

    return record


@app.get("/records/me/stats", response_model=schemas.RecordStatsResponse, tags=["Record"])
def get_my_record_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    total_records = (
        db.query(func.count(models.Record.id))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    avg_typing_speed = (
        db.query(func.avg(models.Record.typing_speed))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    avg_accuracy = (
        db.query(func.avg(models.Record.accuracy))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    best_typing_speed = (
        db.query(func.max(models.Record.typing_speed))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    best_accuracy = (
        db.query(func.max(models.Record.accuracy))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    return {
        "total_records": int(total_records),
        "avg_typing_speed": round(float(avg_typing_speed), 2),
        "avg_accuracy": round(float(avg_accuracy), 2),
        "best_typing_speed": int(best_typing_speed),
        "best_accuracy": round(float(best_accuracy), 2),
    }

# -------------------------
# Gemini AI
# -------------------------
@app.post("/ai/explain-record", response_model=schemas.CodeExplanationResponse, tags=["AI"])
def explain_record(
    request: schemas.CodeExplanationRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    record = (
        db.query(models.Record)
        .filter(
            models.Record.id == request.record_id,
            models.Record.user_id == current_user.id,
        )
        .first()
    )

    if not record:
        raise HTTPException(status_code=404, detail="기록을 찾을 수 없습니다.")

    practice_text = (
        db.query(models.PracticeText)
        .filter(models.PracticeText.id == record.text_id)
        .first()
    )

    if not practice_text:
        raise HTTPException(status_code=404, detail="연습 텍스트를 찾을 수 없습니다.")

    existing = (
        db.query(models.AIExplanation)
        .filter(models.AIExplanation.record_id == record.id)
        .first()
    )

    if existing:
        return schemas.CodeExplanationResponse(
            summary=existing.summary,
            key_concepts=json.loads(existing.key_concepts) if existing.key_concepts else [],
            line_by_line=json.loads(existing.line_by_line) if existing.line_by_line else [],
            expected_output=existing.expected_output,
            feedback=existing.feedback or "",
        )

    try:
        result = generate_code_explanation_with_gemini(
            title=practice_text.title,
            content=practice_text.content,
            language=practice_text.language,
            difficulty=practice_text.difficulty,
            typing_speed=record.typing_speed,
            accuracy=record.accuracy,
            mistake_count=record.mistake_count,
            duration=record.duration,
        )
    except Exception as e:
        print("AI 코드 해설 생성 실패:", repr(e))
        raise HTTPException(
            status_code=500,
            detail=f"AI 코드 해설 생성 실패: {repr(e)}",
        )

    ai_explanation = models.AIExplanation(
        record_id=record.id,
        summary=result.get("summary", ""),
        key_concepts=json.dumps(result.get("key_concepts", []), ensure_ascii=False),
        line_by_line=json.dumps(result.get("line_by_line", []), ensure_ascii=False),
        expected_output=result.get("expected_output"),
        feedback=result.get("feedback", ""),
    )

    db.add(ai_explanation)
    db.commit()

    return schemas.CodeExplanationResponse(
        summary=result.get("summary", ""),
        key_concepts=result.get("key_concepts", []),
        line_by_line=result.get("line_by_line", []),
        expected_output=result.get("expected_output"),
        feedback=result.get("feedback", ""),
    )


@app.post("/ai/custom-practice", response_model=schemas.CustomPracticeResponse, tags=["AI"])
def create_custom_practice(
    request: schemas.CustomPracticeRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    total_records = (
        db.query(func.count(models.Record.id))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    avg_typing_speed = (
        db.query(func.avg(models.Record.typing_speed))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    avg_accuracy = (
        db.query(func.avg(models.Record.accuracy))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    avg_mistake_count = (
        db.query(func.avg(models.Record.mistake_count))
        .filter(models.Record.user_id == current_user.id)
        .scalar()
    ) or 0

    try:
        result = generate_custom_practice_with_gemini(
            language=request.language,
            difficulty=request.difficulty,
            topic=request.topic,
            avg_typing_speed=round(float(avg_typing_speed), 2),
            avg_accuracy=round(float(avg_accuracy), 2),
            avg_mistake_count=round(float(avg_mistake_count), 2),
            total_records=int(total_records),
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI 맞춤형 코드 생성 중 오류가 발생했습니다: {str(e)}",
        )

    content = result.get("content", "").strip()

    if not content:
        raise HTTPException(status_code=500, detail="AI가 코드를 생성하지 못했습니다.")

    db_text = models.PracticeText(
        title=result.get("title", "AI 맞춤형 연습 코드"),
        content=content,
        language=result.get("language", request.language),
        difficulty=result.get("difficulty", request.difficulty),
        is_ai_generated=True,
        creator_id=current_user.id,
    )

    db.add(db_text)
    db.commit()
    db.refresh(db_text)

    return schemas.CustomPracticeResponse(
        id=db_text.id,
        title=db_text.title,
        content=db_text.content,
        language=db_text.language,
        difficulty=db_text.difficulty,
        reason=result.get("reason", "사용자의 기록을 바탕으로 생성된 코드입니다."),
        goal=result.get("goal", "정확도와 속도를 함께 향상하는 것이 목표입니다."),
    )


@app.get("/mypage/ai-practices", response_model=list[schemas.AIPracticeTextSummary], tags=["MyPage"])
def get_my_ai_practices(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.PracticeText).filter(
        models.PracticeText.is_ai_generated == True,
        models.PracticeText.creator_id == current_user.id,
    )

    if hasattr(models.PracticeText, "created_at"):
        query = query.order_by(models.PracticeText.created_at.desc())
    else:
        query = query.order_by(models.PracticeText.id.desc())

    texts = query.all()
    return texts


# -------------------------
# Battle Ranking (단계 5-3)
# -------------------------
@app.post("/battle/rankings", response_model=schemas.BattleRankingResponse, tags=["Battle"])
def create_battle_ranking(
    ranking: schemas.BattleRankingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """랭킹 모드 도전 결과 1건 저장 — JWT 인증 필요
    매 도전마다 새 row 삽입 (사용자별 최고만 유지하지 않음 — TOP N 정렬로 자동 노출)
    """
    db_ranking = models.BattleRanking(
        user_id=current_user.id,
        nickname=ranking.nickname,
        language=ranking.language,
        bots_killed=ranking.bots_killed,
        peak_combo=ranking.peak_combo,
        peak_wpm=ranking.peak_wpm,
        total_keystrokes=ranking.total_keystrokes,
        accuracy=ranking.accuracy,
        duration=ranking.duration,
    )
    db.add(db_ranking)
    db.commit()
    db.refresh(db_ranking)

    update_daily_quests_on_battle_ranking(current_user.id, db)
    check_achievements_on_battle_ranking(current_user.id, db_ranking, db)

    return db_ranking


@app.get("/battle/rankings", response_model=list[schemas.BattleRankingResponse], tags=["Battle"])
def get_battle_rankings(
    language: str | None = Query(None, description="언어 필터 (예: C, Python, Java). 미지정 시 전체 통합."),
    limit: int = Query(10, ge=1, le=100, description="조회 개수 (기본 10, 최대 100)"),
    db: Session = Depends(get_db),
):
    """랭킹 TOP N 조회 — 인증 불필요 (공개 등수표)
    정렬: bots_killed desc → peak_wpm desc (동률 시)
    """
    query = db.query(models.BattleRanking)
    if language:
        query = query.filter(models.BattleRanking.language == language)
    rankings = (
        query
        .order_by(
            models.BattleRanking.bots_killed.desc(),
            models.BattleRanking.peak_wpm.desc(),
        )
        .limit(limit)
        .all()
    )
    return rankings


# -------------------------
# My Battle Stats / Rankings / Recent (단계 5-4 — 마이페이지 배틀 섹션)
# -------------------------
SUPPORTED_LANGUAGES = ["C", "Python", "Java"]


@app.get("/battle/my-stats", response_model=schemas.MyBattleStatsResponse, tags=["Battle"])
def get_my_battle_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """본인 배틀 통계 — 총 도전 횟수 + 최고 처치/콤보/WPM"""
    total = db.query(func.count(models.BattleRanking.id)).filter(
        models.BattleRanking.user_id == current_user.id
    ).scalar() or 0
    max_bots = db.query(func.max(models.BattleRanking.bots_killed)).filter(
        models.BattleRanking.user_id == current_user.id
    ).scalar() or 0
    max_combo = db.query(func.max(models.BattleRanking.peak_combo)).filter(
        models.BattleRanking.user_id == current_user.id
    ).scalar() or 0
    max_wpm = db.query(func.max(models.BattleRanking.peak_wpm)).filter(
        models.BattleRanking.user_id == current_user.id
    ).scalar() or 0
    return {
        "total_challenges": int(total),
        "max_bots_defeated": int(max_bots),
        "max_combo": int(max_combo),
        "max_wpm": int(max_wpm),
    }


@app.get("/battle/my-rankings", response_model=list[schemas.MyLanguageRankingResponse], tags=["Battle"])
def get_my_battle_rankings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """언어별 본인 순위 — 도전 안 한 언어는 my_rank=None
    순위 계산: 본인보다 (bots_killed > 본인) OR (bots_killed == 본인 AND peak_wpm > 본인) 인 row 카운트 + 1
    total_players: 해당 언어 도전한 distinct user 수
    """
    results = []
    for lang in SUPPORTED_LANGUAGES:
        my_best = (
            db.query(models.BattleRanking)
            .filter(
                models.BattleRanking.user_id == current_user.id,
                models.BattleRanking.language == lang,
            )
            .order_by(
                models.BattleRanking.bots_killed.desc(),
                models.BattleRanking.peak_wpm.desc(),
            )
            .first()
        )
        total_players = db.query(
            func.count(distinct(models.BattleRanking.user_id))
        ).filter(models.BattleRanking.language == lang).scalar() or 0

        if not my_best:
            results.append({
                "language": lang,
                "my_rank": None,
                "total_players": int(total_players),
                "percentile": None,
                "best_bots_defeated": 0,
                "best_wpm": 0,
                "best_combo": 0,
            })
            continue

        higher_count = db.query(func.count(models.BattleRanking.id)).filter(
            models.BattleRanking.language == lang,
            or_(
                models.BattleRanking.bots_killed > my_best.bots_killed,
                and_(
                    models.BattleRanking.bots_killed == my_best.bots_killed,
                    models.BattleRanking.peak_wpm > my_best.peak_wpm,
                ),
            ),
        ).scalar() or 0
        my_rank = int(higher_count) + 1
        percentile = (
            round((my_rank / total_players) * 100, 1) if total_players > 0 else None
        )

        results.append({
            "language": lang,
            "my_rank": my_rank,
            "total_players": int(total_players),
            "percentile": percentile,
            "best_bots_defeated": my_best.bots_killed,
            "best_wpm": my_best.peak_wpm,
            "best_combo": my_best.peak_combo,
        })
    return results


@app.get("/battle/my-recent", response_model=list[schemas.MyRecentRankingResponse], tags=["Battle"])
def get_my_recent_battles(
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """본인 최근 N개 도전 — created_at desc 순. is_personal_best: 해당 언어 최고와 일치 여부"""
    recents = (
        db.query(models.BattleRanking)
        .filter(models.BattleRanking.user_id == current_user.id)
        .order_by(models.BattleRanking.created_at.desc())
        .limit(limit)
        .all()
    )
    # 각 언어별 본인 최고 bots_killed 한 번에 조회 (반복 쿼리 방지)
    language_best = {}
    for lang in SUPPORTED_LANGUAGES:
        best = db.query(func.max(models.BattleRanking.bots_killed)).filter(
            models.BattleRanking.user_id == current_user.id,
            models.BattleRanking.language == lang,
        ).scalar() or 0
        language_best[lang] = best

    return [
        {
            "id": r.id,
            "language": r.language,
            "bots_defeated": r.bots_killed,
            "peak_wpm": r.peak_wpm,
            "peak_combo": r.peak_combo,
            "created_at": r.created_at,
            "is_personal_best": r.bots_killed == language_best.get(r.language, 0),
        }
        for r in recents
    ]

@app.get(
    "/attendance/me",
    response_model=schemas.MyAttendanceSummaryResponse,
    tags=["Attendance"],
)
def get_my_attendance_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    last_log = (
        db.query(models.AttendanceLog)
        .filter(models.AttendanceLog.user_id == current_user.id)
        .order_by(models.AttendanceLog.attendance_date.desc())
        .first()
    )

    total_days = (
        db.query(func.count(models.AttendanceLog.id))
        .filter(models.AttendanceLog.user_id == current_user.id)
        .scalar()
        or 0
    )

    current_streak = last_log.streak_count if last_log else 0
    last_date = last_log.attendance_date if last_log else None

    next_bonus_day = None
    next_bonus_reward = None

    if current_streak < 7:
        next_bonus_day = 7
        next_bonus_reward = 100
    elif current_streak < 14:
        next_bonus_day = 14
        next_bonus_reward = 250
    elif current_streak < 30:
        next_bonus_day = 30
        next_bonus_reward = 700

    return {
        "current_streak": current_streak,
        "last_attendance_date": last_date,
        "total_attendance_days": int(total_days),
        "next_bonus_day": next_bonus_day,
        "next_bonus_reward": next_bonus_reward,
    }

@app.get(
    "/daily-quests/today",
    response_model=list[schemas.UserDailyQuestResponse],
    tags=["Daily Quest"],
)
def get_today_daily_quests(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rows = ensure_today_daily_quests(current_user.id, db)

    return [build_user_daily_quest_response(row) for row in rows]

@app.post(
    "/daily-quests/{user_daily_quest_id}/claim",
    response_model=schemas.ClaimDailyQuestResponse,
    tags=["Daily Quest"],
)
def claim_daily_quest_reward(
    user_daily_quest_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    row = (
        db.query(models.UserDailyQuest)
        .filter(
            models.UserDailyQuest.id == user_daily_quest_id,
            models.UserDailyQuest.user_id == current_user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="일일퀘스트를 찾을 수 없습니다.",
        )

    if not row.completed:
        raise HTTPException(
            status_code=400,
            detail="아직 완료되지 않은 퀘스트입니다.",
        )

    if row.reward_claimed:
        raise HTTPException(
            status_code=400,
            detail="이미 보상을 수령했습니다.",
        )

    reward = row.quest.reward_points

    current_user.points += reward
    row.reward_claimed = True

    db.add(current_user)
    db.add(row)
    db.commit()
    db.refresh(current_user)

    return {
        "message": "보상을 수령했습니다.",
        "reward_points": reward,
        "current_points": current_user.points,
    }

@app.get(
    "/achievements",
    response_model=list[schemas.UserAchievementResponse],
    tags=["Achievement"],
)
def get_achievements(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    achievements = (
        db.query(models.Achievement)
        .filter(models.Achievement.is_active == True)
        .all()
    )

    user_achievements = (
        db.query(models.UserAchievement)
        .filter(models.UserAchievement.user_id == current_user.id)
        .all()
    )

    user_map = {
        item.achievement_id: item
        for item in user_achievements
    }

    result = []

    for achievement in achievements:
        user_achievement = user_map.get(achievement.id)

        result.append(
            {
                "id": user_achievement.id if user_achievement else None,
                "achievement_id": achievement.id,
                "code": achievement.code,
                "title": achievement.title,
                "description": achievement.description,
                "condition_type": achievement.condition_type,
                "condition_value": achievement.condition_value,
                "reward_points": achievement.reward_points,
                "completed": user_achievement.completed if user_achievement else False,
                "reward_claimed": user_achievement.reward_claimed
                if user_achievement
                else False,
                "achieved_at": user_achievement.achieved_at
                if user_achievement
                else None,
            }
        )

    return result

@app.post(
    "/achievements/{user_achievement_id}/claim",
    response_model=schemas.ClaimAchievementResponse,
    tags=["Achievement"],
)
def claim_achievement_reward(
    user_achievement_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    row = (
        db.query(models.UserAchievement)
        .filter(
            models.UserAchievement.id == user_achievement_id,
            models.UserAchievement.user_id == current_user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="업적을 찾을 수 없습니다.",
        )

    if not row.completed:
        raise HTTPException(
            status_code=400,
            detail="아직 달성하지 않은 업적입니다.",
        )

    if row.reward_claimed:
        raise HTTPException(
            status_code=400,
            detail="이미 보상을 수령했습니다.",
        )

    reward = row.achievement.reward_points

    current_user.points += reward
    row.reward_claimed = True

    db.add(current_user)
    db.add(row)
    db.commit()
    db.refresh(current_user)

    return {
        "message": "업적 보상을 수령했습니다.",
        "reward_points": reward,
        "current_points": current_user.points,
    }

# 테이블 생성
# models.Base.metadata.drop_all(bind=engine) 
models.Base.metadata.create_all(bind=engine)

with SessionLocal() as seed_db:
    seed_daily_quests(seed_db)
    seed_achievements(seed_db)

@app.post("/ai/explain-code")
def explain_code(data: dict):

    code = data.get("code", "")

    prompt = f"""
다음 코드를 초보자도 이해할 수 있게 설명해줘.

설명 형식:
1. 코드 역할
2. 주요 문법 설명
3. 코드 흐름 설명
4. 초보자 팁

코드:
{code}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    return {
        "summary": response.text
    }

@app.post("/users/add-points")
def add_points(
    amount: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.points += amount

    db.commit()
    db.refresh(current_user)

    return {
        "points": current_user.points
    }
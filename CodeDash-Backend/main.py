import os
import json
from datetime import datetime, timedelta
from dotenv import load_dotenv
from google import genai

from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy import distinct, func, or_, and_
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, SessionLocal


# 테이블 생성
# models.Base.metadata.drop_all(bind=engine) 
models.Base.metadata.create_all(bind=engine)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY가 설정되지 않았습니다.")

client = genai.Client(api_key=GEMINI_API_KEY)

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
],   # 배포 시 프론트 주소만 허용 권장
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 보안 설정
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

SECRET_KEY = "codedash_super_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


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

def safe_json_parse(text: str):
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        cleaned = text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned.replace("```json", "").replace("```", "").strip()
        elif cleaned.startswith("```"):
            cleaned = cleaned.replace("```", "").strip()
        return json.loads(cleaned)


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
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY가 설정되지 않았습니다.")

    prompt = f"""
너는 초보 개발자를 위한 코드 학습 도우미야.
아래 코드는 사용자가 CodeDash에서 타자 연습한 코드야.
사용자가 단순히 코드를 따라 치는 것에서 끝나지 않고, 코드의 의미와 실행 결과를 이해할 수 있도록 쉽게 설명해줘.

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

[응답 조건]
1. 대학생 초보 개발자가 이해할 수 있도록 쉽게 설명할 것
2. 너무 어려운 용어를 사용하지 말 것
3. 코드 전체가 무엇을 하는지 먼저 설명할 것
4. 중요한 문법을 정리할 것
5. 가능하면 줄 단위로 설명할 것
6. 코드의 예상 실행 결과를 알려줄 것
7. 사용자의 타자 속도, 정확도, 실수 개수를 바탕으로 짧은 피드백을 제공할 것
8. 반드시 아래 JSON 형식으로만 응답할 것

{{
 "summary": "코드 전체 설명",
 "key_concepts": ["중요 문법1", "중요 문법2"],
 "line_by_line": ["1번째 줄 설명", "2번째 줄 설명"],
 "expected_output": "예상 실행 결과. 출력값이 명확하지 않으면 null",
 "feedback": "사용자의 타자 기록을 바탕으로 한 짧은 피드백"
}}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )

    return safe_json_parse(response.text)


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
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY가 설정되지 않았습니다.")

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
8. 반드시 아래 JSON 형식으로만 응답할 것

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
    )

    return safe_json_parse(response.text)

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

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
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


@app.get("/texts", response_model=list[schemas.PracticeTextSummary], tags=["Practice"])
def get_texts(
    language: str = Query(..., description="예: python, java, cpp"),
    difficulty: str | None = Query(None, description="예: Easy, Normal, Hard"),
    db: Session = Depends(get_db)
):
    query = db.query(models.PracticeText).filter(
        models.PracticeText.language == language
    )

    if difficulty:
        query = query.filter(models.PracticeText.difficulty == difficulty)

    texts = query.all()
    return texts


@app.get("/texts/{text_id}", response_model=schemas.PracticeTextResponse, tags=["Practice"])
def get_text_detail(text_id: int, db: Session = Depends(get_db)):
    text = db.query(models.PracticeText).filter(
        models.PracticeText.id == text_id
    ).first()

    if not text:
        raise HTTPException(status_code=404, detail="해당 예문을 찾을 수 없습니다.")

    return text


# -------------------------
# Record
# -------------------------
@app.post("/records", response_model=schemas.RecordResponse, tags=["Record"])
def create_record(
    record: schemas.RecordCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    practice_text = db.query(models.PracticeText).filter(
        models.PracticeText.id == record.text_id
    ).first()

    if not practice_text:
        raise HTTPException(status_code=404, detail="연습 텍스트를 찾을 수 없습니다.")

    db_record = models.Record(
        typing_speed=record.typing_speed,
        accuracy=record.accuracy,
        duration=record.duration,
        total_chars=record.total_chars,
        correct_chars=record.correct_chars,
        mistake_count=record.mistake_count or 0,
        user_id=current_user.id,
        text_id=record.text_id
    )

    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    return db_record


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
        raise HTTPException(
            status_code=500,
            detail=f"AI 코드 해설 생성 중 오류가 발생했습니다: {str(e)}",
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
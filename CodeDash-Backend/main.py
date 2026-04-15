from datetime import datetime, timedelta

from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy import func
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, SessionLocal


# 테이블 생성
# models.Base.metadata.drop_all(bind=engine) 
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CodeDash API",
    description="CodeDash 1차 구현용 백엔드 API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # 배포 시 프론트 주소만 허용 권장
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
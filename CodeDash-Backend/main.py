from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm 

import models, schemas
from database import engine, SessionLocal

# --- [DB 스키마 동기화 마법] ---
# 테이블 구조를 변경해야 하므로, 기존 테이블을 삭제하고 새로 만듭니다.
# ★ 주의: 데이터가 모두 삭제됩니다. 한 번 실행 후 테이블이 생성되면 아래 drop_all 줄은 다시 주석 처리하세요.
# models.Base.metadata.drop_all(bind=engine) 
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 보안 및 인증 설정
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

SECRET_KEY = "codedash_super_secret_key" # 실제 배포 시에는 환경변수로 관리하세요.
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# DB 세션 의존성
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 현재 로그인한 유저 확인 함수
def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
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

# --- [1. 회원가입 API] ---
@app.post("/signup", response_model=schemas.UserResponse, tags=["Authentication"])
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 아이디 중복 확인
    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(status_code=400, detail="이미 존재하는 아이디입니다.")
    
    # 닉네임 중복 확인 (화면 설계서 및 요구사항 반영)
    if db.query(models.User).filter(models.User.nickname == user.nickname).first():
        raise HTTPException(status_code=400, detail="이미 존재하는 닉네임입니다.")

    hashed_password = pwd_context.hash(user.password)
    
    # ERD 및 설계서에 맞춘 데이터 삽입
    db_user = models.User(
        username=user.username,
        password=hashed_password,
        email=user.email,
        nickname=user.nickname,
        school_name=user.school_name
        # current_title, current_border 등은 models.py의 default 값이 적용됩니다.
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- [2. 로그인 API] ---
@app.post("/login", response_model=schemas.Token, tags=["Authentication"])
def login(user_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == user_data.username).first()

    if not user or not pwd_context.verify(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 잘못되었습니다.",
        )
    
    # JWT 토큰 생성
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = jwt.encode(
        {"sub": user.username, "exp": datetime.utcnow() + access_token_expires},
        SECRET_KEY, 
        algorithm=ALGORITHM
    )

    return {"access_token": access_token, "token_type": "bearer"}

# --- [3. 내 프로필 조회 API] ---
# 화면 설계서의 '마이페이지/프로필' 영역 구현을 위한 데이터 제공
@app.get("/users/me", response_model=schemas.UserResponse, tags=["User"])
def read_user_profile(current_user: models.User = Depends(get_current_user)):
    return current_user

# --- [4. 점수 저장 API] ---
@app.post("/records", response_model=schemas.Record, tags=["Record"])
def create_record(record: schemas.RecordCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # 요청 받은 데이터에 현재 로그인한 유저 ID와 지문 ID를 결합
    db_record = models.Record(
        typing_speed=record.typing_speed,
        accuracy=record.accuracy,
        user_id=current_user.id,
        text_id=record.text_id
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


# 1. 예문 등록 API (테스트 데이터를 넣을 때 사용)
@app.post("/texts/", response_model=schemas.PracticeText, tags=["Practice"])
def create_practice_text(text: schemas.PracticeTextCreate, db: Session = Depends(get_db)):
    db_text = models.PracticeText(**text.dict())
    db.add(db_text)
    db.commit()
    db.refresh(db_text)
    return db_text

# 2. 언어별 예문 목록 가져오기 (유저가 언어를 선택했을 때 제목 리스트를 보여줌)
@app.get("/texts/{language}", tags=["Practice"])
def get_texts_by_language(language: str, db: Session = Depends(get_db)):
    texts = db.query(models.PracticeText).filter(models.PracticeText.language == language).all()
    return texts

# 3. 특정 예문 상세 보기 (유저가 제목을 클릭했을 때 실제 코드를 내려줌)
@app.get("/text-detail/{text_id}", response_model=schemas.PracticeText, tags=["Practice"])
def get_text_detail(text_id: int, db: Session = Depends(get_db)):
    text = db.query(models.PracticeText).filter(models.PracticeText.id == text_id).first()
    if not text:
        raise HTTPException(status_code=404, detail="해당 예문을 찾을 수 없습니다.")
    return text
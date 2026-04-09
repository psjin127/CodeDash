from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm 

import models, schemas
from database import engine, SessionLocal

# 방금 만든 파일들 불러오기
import models, schemas
from database import engine, SessionLocal

# ★ 이 한 줄이 마법의 코드입니다: 서버 켜질 때 models.py를 읽고 MySQL에 빈 테이블을 짠! 만듭니다.
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS 설정 (이전과 동일)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 비밀번호 암호화 도구 세팅
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# DB 세션 연결 함수 (요청이 올 때만 DB 문을 열고 닫습니다)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- [회원가입 API] ---
@app.post("/signup", response_model=schemas.UserResponse, tags=["Authentication"])
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. 프론트에서 받은 비밀번호를 해시(Hash)로 암호화
    hashed_password = pwd_context.hash(user.password)
    
    # 2. DB에 넣을 유저 객체 조립 (암호화된 비밀번호 사용)
    db_user = models.User(
        username=user.username,
        password=hashed_password,
        school_name=user.school_name
    )
    
    # 3. DB에 저장하고 확정(commit)
    db.add(db_user)
    db.commit()
    db.refresh(db_user) # 저장된 후 부여된 id 값 등을 다시 불러옴
    
    # 4. 완료된 유저 정보 반환 (schemas.UserResponse 규칙에 따라 비밀번호는 걸러짐)
    return db_user

# JWT 설정
SECRET_KEY = "codedash_super_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# ---[로그인 API] ---
@app.post("/login", response_model=schemas.Token, tags=["Authentication"])
# user_data의 타입을 OAuth2PasswordRequestForm으로 바꿉니다.
def login(user_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # 검사할 때 user_data.username, user_data.password로 접근하는 건 동일합니다.
    user = db.query(models.User).filter(models.User.username == user_data.username).first()

    if not user or not pwd_context.verify(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 잘못되었습니다.",
        )

    # ... 이하 토큰 생성 로직은 동일 ...
    
    #3. 로그인 성공 시 JWT 토큰 제작
    data_to_encode = {"sub": user.username}
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    data_to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(data_to_encode, SECRET_KEY, algorithm=ALGORITHM)

    #4. 토큰 반환
    return {"access_token": encoded_jwt, "token_type": "bearer"}

# 1. 토큰을 어디서 가져올지 설정 (login 주소에서 가져온다고 명시)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")
    # 토큰을 읽어서 현재 로그인한 유저가 누구인지 알려주는 함수
def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    # 실제로는 프론트엔드에서 Header에 담아 보낸 토큰을 읽어야 합니다.
    # 지금은 개념 이해를 위해 가장 핵심적인 로직만 먼저 넣겠습니다.
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="로그인이 필요한 서비스입니다.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # 1. 토큰 해독 (우리가 설정한 SECRET_KEY 사용)
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    # 2. 토큰 속 유저가 실제 DB에 있는지 확인 (성진님의 2번 보안 가설 적용!)
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception
    return user # 검문 통과! 유저 정보를 반환합니다.

# ---[점수 저장 API] ---
@app.post("/records", tags=["Typing Records"], summary="연습 결과 저장")
def save_typing_record(
    record_data: schemas.RecordCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # 여기서 위 검문소를 거칩니다!
):
    # 검문소를 통과한 current_user의 ID를 사용해 기록 저장
    new_record = models.Record(
        user_id=current_user.id,
        typing_speed=record_data.typing_speed,
        accuracy=record_data.accuracy
    )
    
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    
    return {"message": "기록이 성공적으로 저장되었습니다.", "record_id": new_record.id}

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# 1. 환경 변수 로드 (.env 파일을 읽어옵니다)
load_dotenv()

# 2. DB 연결 주소 설정 (환경 변수에서 가져오기)
# 만약 환경 변수가 없으면 기본값을 사용하거나 에러를 내도록 설정할 수 있습니다.
SQLALCHEMY_DATABASE_URL = os.getenv("DB_URL")

if not SQLALCHEMY_DATABASE_URL:
    raise ValueError("DB_URL이 설정되지 않았습니다. .env 파일을 확인해 주세요.")

# 3. 엔진 생성
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# 4. 세션 생성기
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 5. 베이스 모델
Base = declarative_base()
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# 1. DB 연결 주소 설정
# 형식: "mysql+pymysql://아이디:비밀번호@호스트주소:포트/데이터베이스이름"
# 주의: '비밀번호입력' 부분을 실제 MySQL 비밀번호로 반드시 변경해 주세요!
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:1234@localhost:3306/codedash_db"

# 2. 엔진 생성 (파이썬과 DB가 대화할 수 있게 해주는 핵심 장치)
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# 3. 세션 생성기 (데이터를 넣거나 뺄 때 사용하는 '창구' 역할)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. 베이스 모델 (앞으로 만들 테이블들의 기본 뼈대)
Base = declarative_base()
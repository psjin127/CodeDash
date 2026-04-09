from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False) # ERD 반영
    nickname = Column(String(50), unique=True, nullable=False) # 화면 설계서 반영
    school_name = Column(String(100), nullable=True)
    
    # 시각적 요소 (인벤토리 대신 직접 필드로 관리)
    current_title = Column(String(100), default="입문자")
    current_border = Column(String(100), default="default_border.png")
    
    tier = Column(String(20), default="Bronze")
    points = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())

class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    typing_speed = Column(Integer)
    accuracy = Column(Float)
    created_at = Column(DateTime, default=func.now())
    
    # 외래 키 추가: practice_texts 테이블의 id를 참조합니다.
    user_id = Column(Integer, ForeignKey("users.id"))
    text_id = Column(Integer, ForeignKey("practice_texts.id")) # 신규 추가

    # 관계 설정: 객체 참조를 통해 데이터를 더 쉽게 가져올 수 있습니다.
    user = relationship("User", back_populates="records")
    text = relationship("PracticeText") # 해당 기록이 참조하는 지문 정보

class PracticeText(Base):
    __tablename__ = "practice_texts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)   # 예제 제목 (예: "포인터 기초")
    content = Column(Text, nullable=False)        # 실제 코드 내용
    language = Column(String(20), index=True)    # 분류 (cpp, python 등)
    difficulty = Column(String(10), default="Normal") # 난이도
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func # func.utcnow()를 쓰기 위해 필요합니다.
from database import Base

# ... 아래 클래스 코드는 그대로 두시면 됩니다 ...

class User(Base):
    __tablename__ = "users" # 실제 MySQL에 만들어질 테이블 이름

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False) # 여기에 암호화된 비밀번호가 들어갑니다.
    school_name = Column(String(100), nullable=True)
    tier = Column(String(20), default="Bronze")
    points = Column(Integer, default=0)

class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    typing_speed = Column(Integer)
    accuracy = Column(Integer)
    created_at = Column(DateTime, server_default=func.utcnow())
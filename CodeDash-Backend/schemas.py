from pydantic import BaseModel
from typing import Optional

# 1. 프론트엔드에서 날아올 회원가입 데이터 양식
class UserCreate(BaseModel):
    username: str
    password: str
    school_name: str

# 2. 회원가입 완료 후 프론트엔드로 돌려줄 데이터 양식 (비밀번호 제외!)
class UserResponse(BaseModel):
    id: int
    username: str
    school_name: str
    tier: str
    points: int

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class RecordCreate(BaseModel) :
    typing_speed: int
    accuracy: int
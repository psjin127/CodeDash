from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    password: str
    email: EmailStr
    nickname: str
    school_name: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    username: str
    nickname: str
    email: str
    school_name: Optional[str]
    current_title: str
    current_border: str
    tier: str
    points: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class RecordCreate(BaseModel):
    typing_speed: int
    accuracy: float
    text_id: int 

class Record(BaseModel):
    id: int
    typing_speed: int
    accuracy: int
    text_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PracticeTextBase(BaseModel):
    title: str
    content: str
    language: str
    difficulty: str = "Normal"

class PracticeTextCreate(PracticeTextBase):
    pass

class PracticeText(PracticeTextBase):
    id: int

    class Config:
        from_attributes = True
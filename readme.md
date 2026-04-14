백엔드 설치 패키지
pip install fastapi uvicorn sqlalchemy pymysql passlib[bcrypt] python-jose python-multipart email-validator

실행방법
uvicorn main:app --reload

Swagger
http://127.0.0.1:8000/docs
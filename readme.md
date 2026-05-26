# CodeDash

CodeDash는 코드를 직접 타이핑하며 연습하고, 기록을 저장하고, 미니게임/랭킹/퀘스트/상점 요소로 학습 동기를 제공하는 웹 애플리케이션입니다.

- Frontend: React 19, Vite, React Router, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, MySQL, JWT 인증
- AI 기능: Google Gemini API를 사용한 코드 해설 및 맞춤 연습 코드 생성

## 주요 기능

- 회원가입, 로그인, JWT 기반 인증
- C, Python, Java, Symbol 예제 기반 타이핑 연습
- WPM, 정확도, 소요 시간, 오타 수 등 연습 기록 저장
- 기록 상세 결과 및 AI 코드 해설
- AI 맞춤 연습 코드 생성
- 배틀 미니게임, 언어별/통합 랭킹
- 출석 보상, 일일 퀘스트, 업적 보상
- 포인트 상점, 테마/타이핑 효과/프로필 아이콘/폰트/사운드 꾸미기
- 마이페이지 통계, 최근 기록, 인벤토리, 배틀 기록 확인

## 프로젝트 구조

```text
CodeDash/
├─ .env.example
├─ .gitignore
├─ readme.md
├─ requirements.txt
├─ CodeDash-Backend/
│  ├─ main.py
│  ├─ database.py
│  ├─ models.py
│  ├─ schemas.py
│  ├─ practice_data.json
│  ├─ insert_sample.py
│  ├─ requirements.txt
│  └─ run_server.bat
└─ CodeDash-Frontend/
   ├─ package.json
   ├─ package-lock.json
   ├─ index.html
   ├─ vite.config.js
   ├─ tailwind.config.js
   ├─ postcss.config.js
   ├─ eslint.config.js
   ├─ DESIGN.md
   ├─ README.md
   ├─ public/
   │  ├─ favicon.svg
   │  ├─ icons.svg
   │  └─ sounds/
   │     ├─ keyboard/
   │     ├─ duck/
   │     ├─ rain/
   │     └─ spaceship/
   └─ src/
      ├─ main.jsx
      ├─ App.jsx
      ├─ index.css
      ├─ App.css
      ├─ routes/
      ├─ layouts/
      ├─ pages/
      ├─ api/
      ├─ contexts/
      ├─ components/
      ├─ data/
      ├─ hooks/
      ├─ utils/
      └─ assets/
```

## 백엔드 구조

`CodeDash-Backend`는 FastAPI 서버입니다.

| 파일                 | 역할                                                                       |
| -------------------- | -------------------------------------------------------------------------- |
| `main.py`            | FastAPI 앱, CORS, 인증, API 라우터, 퀘스트/업적 시드, Gemini 호출 로직     |
| `database.py`        | `.env`의 `DB_URL`을 읽어 SQLAlchemy 엔진과 세션 생성                       |
| `models.py`          | SQLAlchemy 테이블 모델 정의                                                |
| `schemas.py`         | Pydantic 요청/응답 스키마 정의                                             |
| `practice_data.json` | 기본 타이핑 연습 문제 데이터                                               |
| `run_server.bat`     | Windows용 백엔드 실행 스크립트                                             |
| `requirements.txt`   | 백엔드 최소 의존성 목록. 실제 실행에는 아래 설치 명령의 추가 패키지도 필요 |

### 백엔드 데이터 모델

서버 시작 시 `models.Base.metadata.create_all(bind=engine)`로 테이블이 자동 생성됩니다.

| 테이블              | 설명                                      |
| ------------------- | ----------------------------------------- |
| `users`             | 사용자 계정, 닉네임, 학교명, 티어, 포인트 |
| `practice_texts`    | DB에 저장된 연습 문제 및 AI 생성 문제     |
| `records`           | 타이핑 연습 결과 기록                     |
| `ai_explanations`   | 기록별 AI 코드 해설 캐시                  |
| `attendance_logs`   | 날짜별 출석 보상 기록                     |
| `daily_quests`      | 일일 퀘스트 원본                          |
| `user_daily_quests` | 사용자별 당일 퀘스트 진행 상태            |
| `achievements`      | 업적 원본                                 |
| `user_achievements` | 사용자별 업적 달성/보상 수령 상태         |
| `battle_rankings`   | 배틀 모드 도전 결과 및 랭킹               |

### 주요 백엔드 API

FastAPI 문서는 서버 실행 후 `http://127.0.0.1:8000/docs`에서 확인할 수 있습니다.

| 분류        | 엔드포인트                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| 상태 확인   | `GET /`, `GET /health`                                                                                                      |
| 인증        | `POST /signup`, `POST /login`                                                                                               |
| 사용자      | `GET /users/me`, `POST /users/add-points`                                                                                   |
| 연습 문제   | `POST /texts`, `GET /texts`, `GET /texts/{text_id}`                                                                         |
| 연습 기록   | `POST /records`, `GET /records/me`, `GET /records/{record_id}`, `GET /records/me/stats`                                     |
| AI          | `POST /ai/explain-record`, `POST /ai/custom-practice`, `POST /ai/explain-code`                                              |
| 마이페이지  | `GET /mypage/ai-practices`                                                                                                  |
| 배틀        | `POST /battle/rankings`, `GET /battle/rankings`, `GET /battle/my-stats`, `GET /battle/my-rankings`, `GET /battle/my-recent` |
| 출석        | `GET /attendance/me`                                                                                                        |
| 일일 퀘스트 | `GET /daily-quests/today`, `POST /daily-quests/{user_daily_quest_id}/claim`                                                 |
| 업적        | `GET /achievements`, `POST /achievements/{user_achievement_id}/claim`                                                       |

## 프론트엔드 구조

`CodeDash-Frontend`는 Vite 기반 React 앱입니다.

| 경로                           | 역할                                                      |
| ------------------------------ | --------------------------------------------------------- |
| `src/main.jsx`                 | React 앱 진입점, `AuthProvider`, `CosmeticsProvider` 등록 |
| `src/App.jsx`                  | 라우터 렌더링                                             |
| `src/routes/AppRouter.jsx`     | 전체 페이지 라우팅                                        |
| `src/layouts/`                 | 인증/메인 레이아웃                                        |
| `src/pages/`                   | 페이지 단위 화면                                          |
| `src/api/`                     | 백엔드 API 호출 함수                                      |
| `src/contexts/`                | 인증 상태, 꾸미기 상태 전역 관리                          |
| `src/components/common/`       | 공통 헤더, 버튼, 입력, 보호 라우트, 로고                  |
| `src/components/auth/`         | 로그인/회원가입 폼                                        |
| `src/components/practice/`     | 타이핑 연습 패널, 타이머, 속도, 정확도, 진행률            |
| `src/components/result/`       | 연습 결과 요약 및 결과 모달                               |
| `src/components/battle/`       | 배틀 모드 화면, 로비, 랭킹, 플레이어 패널, 코드 영역      |
| `src/components/mypage/`       | 마이페이지 섹션별 컴포넌트                                |
| `src/components/shop/`         | 포인트 상점 카드, 미리보기, 구매/장착 모달                |
| `src/components/cosmetics/`    | 테마, 타이핑 효과, 프로필 아이콘, 폰트 레지스트리         |
| `src/data/cosmeticsCatalog.js` | 상점 아이템 카탈로그                                      |
| `src/hooks/cosmetics.js`       | 장착된 꾸미기 요소 조회 훅                                |
| `src/utils/`                   | 토큰, 랭킹 저장, 꾸미기 저장, 사운드, 타이핑 지표 계산    |
| `public/sounds/`               | 키보드/오리/비/우주선 타이핑 사운드                       |

### 프론트엔드 라우트

| 경로                | 페이지         | 인증 |
| ------------------- | -------------- | ---- |
| `/`                 | 홈             | 공개 |
| `/login`            | 로그인         | 공개 |
| `/signup`           | 회원가입       | 공개 |
| `/practice`         | 연습 문제 목록 | 공개 |
| `/practice/:textId` | 타이핑 연습    | 필요 |
| `/result/:recordId` | 연습 결과      | 필요 |
| `/battle`           | 배틀 모드      | 필요 |
| `/shop`             | 포인트 상점    | 공개 |
| `/mypage`           | 마이페이지     | 필요 |

### 프론트엔드 API 연결

프론트엔드는 기본적으로 백엔드를 `http://127.0.0.1:8000`으로 호출합니다.

- 기본 Axios 설정: `CodeDash-Frontend/src/api/axiosInstance.js`
- 포인트 추가 API: `CodeDash-Frontend/src/api/pointApi.js`
- JWT 토큰 저장 키: `codedash_access_token`

백엔드 CORS는 다음 프론트 개발 서버 주소를 허용합니다.

- `http://localhost:5173`
- `http://127.0.0.1:5173`

## 실행 준비

### 필요 프로그램

- Python 3.10 이상
- Node.js와 npm
- MySQL 8.x 또는 호환 DB
- Gemini AI 기능을 사용할 경우 Google Gemini API Key

### 1. MySQL 데이터베이스 생성

MySQL에 접속한 뒤 데이터베이스를 먼저 생성합니다.

```sql
CREATE DATABASE codedash_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. 환경변수 설정

루트의 `.env.example`을 참고해 루트 경로에 `.env` 파일을 만듭니다.

```env
DB_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/codedash_db
GEMINI_API_KEY=YOUR_GEMINI_KEY
```

`GEMINI_API_KEY`는 AI 코드 해설과 AI 맞춤 연습 생성에 필요합니다. AI 기능을 사용하지 않을 때도 서버는 실행할 수 있지만, AI 엔드포인트 호출 시에는 유효한 키가 필요합니다.

### 3. 백엔드 설치 및 실행

Windows PowerShell 기준입니다.

```powershell
cd CodeDash-Backend
python -m venv venv
.\venv\Scripts\activate
python -m pip install --upgrade pip
pip install fastapi uvicorn sqlalchemy pymysql python-dotenv google-genai "passlib[bcrypt]" "python-jose[cryptography]" python-multipart email-validator
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

또는 `CodeDash-Backend` 안에 `venv`를 만든 뒤 아래 스크립트를 실행할 수 있습니다.

```powershell
.\run_server.bat
```

정상 실행 확인:

- Health Check: `http://127.0.0.1:8000/health`
- Swagger UI: `http://127.0.0.1:8000/docs`

### 4. 프론트엔드 설치 및 실행

새 터미널에서 실행합니다.

```powershell
cd CodeDash-Frontend
npm install
npm run dev
```

브라우저에서 접속합니다.

```text
http://localhost:5173
```

## 일반 실행 순서

1. MySQL 서버 실행
2. 루트 `.env`의 `DB_URL` 확인
3. 백엔드 실행: `http://127.0.0.1:8000`
4. 프론트엔드 실행: `http://localhost:5173`
5. 회원가입 후 로그인
6. 연습 문제 선택, 배틀, 마이페이지, 상점 기능 확인

## 개발 스크립트

프론트엔드:

```powershell
cd CodeDash-Frontend
npm run dev
npm run build
npm run lint
npm run preview
```

백엔드:

```powershell
cd CodeDash-Backend
.\venv\Scripts\activate
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## 동작 방식 메모

- 기본 연습 문제는 `practice_data.json`에서 읽고, DB의 `practice_texts`와 병합해 반환합니다.
- AI가 생성한 맞춤 연습 문제는 `practice_texts`에 저장됩니다.
- 연습 기록을 저장하면 일일 퀘스트와 업적 진행도가 함께 갱신됩니다.
- 로그인 시 출석 처리가 실행되고 포인트 보상이 반영됩니다.
- 서버 시작 시 일일 퀘스트와 업적 기본 데이터가 자동으로 시드됩니다.
- 포인트 상점의 꾸미기 보유/장착 상태는 현재 프론트 로컬 스토리지 중심으로 관리됩니다.
- 백엔드 DB 마이그레이션 도구는 아직 없으며, 현재는 SQLAlchemy `create_all` 기반으로 테이블을 생성합니다.

## 문제 해결

| 증상                                | 확인할 내용                                                            |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `DB_URL` 오류                       | 루트 `.env`가 있는지, MySQL 비밀번호와 DB 이름이 맞는지 확인           |
| DB 연결 실패                        | MySQL 서버가 실행 중인지, `codedash_db` 데이터베이스가 생성됐는지 확인 |
| `ModuleNotFoundError: dotenv`       | `pip install python-dotenv` 실행                                       |
| `ModuleNotFoundError: google.genai` | `pip install google-genai` 실행                                        |
| `run_server.bat`에서 venv 오류      | `CodeDash-Backend/venv`가 생성되어 있는지 확인                         |
| 프론트에서 API 실패                 | 백엔드가 `127.0.0.1:8000`에서 실행 중인지 확인                         |
| AI 엔드포인트 실패                  | `.env`의 `GEMINI_API_KEY`가 유효한지 확인                              |

## 참고 파일

- 루트 환경변수 예시: `.env.example`
- 백엔드 진입점: `CodeDash-Backend/main.py`
- 백엔드 DB 모델: `CodeDash-Backend/models.py`
- 프론트 라우터: `CodeDash-Frontend/src/routes/AppRouter.jsx`
- 프론트 API 설정: `CodeDash-Frontend/src/api/axiosInstance.js`
- 프론트 디자인 가이드: `CodeDash-Frontend/DESIGN.md`

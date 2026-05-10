# 🎮 CodeDash Battle 미니게임 설계 문서

## 📌 개요

**CodeDash Battle**은 CodeDash 사이트에 추가될 **1:1 코드 타이핑 대결 미니게임**입니다.
플레이어는 봇과 같은 코드를 빠르고 정확하게 타이핑하며 HP를 깎는 실시간 배틀을 즐깁니다.

- **참고 원본 파일**: `codedash_battle_demo_7.html` (3,571줄, Vanilla JS)
- **목표**: 이 HTML을 React 컴포넌트로 변환하여 CodeDash 프로젝트에 통합
- **접근 경로**: `/battle` 라우트 (로그인 필수)

---

## 🎯 게임 모드 (2가지)

### 1) 일반 모드 (NORMAL)
- 언어, 봇 난이도, 코드 문제를 직접 선택
- 한 판으로 끝나는 일회성 대결
- 승패에 따라 결과 화면 표시

### 2) 랭킹 모드 (RANKING)
- 끝없이 강해지는 봇과 무한 도전
- 봇 처치 시마다 다음 봇이 더 강해짐 (WPM +3, 정확도 +1%)
- HP는 봇 사이에 회복되지 않음 (이전 전투 상처 누적)
- 플레이어가 죽거나 코드를 다 친 시점에 종료
- 처치한 봇 수, 최고 콤보, 최고 WPM 등 기록 → 등수표 등록

---

## 🖥️ 화면 구성 (총 7개)

### 1. 모드 선택 화면 (`mode-select`)
- 일반 모드 / 랭킹 모드 카드 2개
- "통합 등수표 보기" 버튼

### 2. 일반 모드 로비 (`lobby`)
- 언어 선택 (C, Java, Python)
- 봇 난이도 선택 (Easy / Normal / Hard)
- 코드 문제 선택 (선택한 언어/난이도에 해당하는 문제들 표시)
- "전투 시작 →" 버튼

### 3. 랭킹 모드 로비 (`ranking-lobby`)
- 게임 규칙 설명 4가지 표시
- 언어 선택 (C, Java, Python)
- "⚔️ 도전 시작 →" 버튼

### 4. VS 인트로 + 카운트다운 (`vs-intro` + `countdown`)
- "VS" 화면 (플레이어 이름 vs 봇 이름)
- 3 → 2 → 1 카운트다운 후 전투 시작

### 5. 배틀 화면 (`battle`) ⭐ 핵심
- 좌: 플레이어 패널 (HP, 코드, 콤보, WPM)
- 우: 봇 패널 (HP, 코드, 콤보, WPM)
- 하단: 디버프 슬롯 (F1~F4)
- 상단: BATTLE LIVE 표시, 타이머

### 6. 결과 화면 (`result` / `ranking-result`)
- **일반 모드**: VICTORY/DEFEAT, 최종 WPM/정확도/최대콤보/디버프 사용횟수
- **랭킹 모드**: 처치한 봇 수(크게), 최고콤보, 최고WPM, 총 타자수, 정확도, 플레이시간 + 닉네임 등록 + 등수표

### 7. 등수표 화면 (`rankings-view`)
- TOP 10 통합 랭킹 테이블 (순위, 이름, 언어, 처치, 최고콤보, WPM)

---

## ⚙️ 핵심 게임 시스템

### HP 시스템
- 초기 HP: **100**
- 정타 1글자당 적에게 데미지: **0.5** (콤보 배수 적용)
- 오타 1번당 자기 HP 감소: **2**
- HP가 0이 되면 패배

### 콤보 시스템
| 콤보 수 | 배수 | 라벨 | 레벨 |
|---------|------|------|------|
| 30+ | ×6.0 | PERFECT! | 4 |
| 20+ | ×4.0 | AMAZING! | 3 |
| 10+ | ×2.5 | GREAT! | 2 |
| 5+ | ×1.5 | GOOD! | 1 |
| 0~4 | ×1.0 | (없음) | 0 |

### 회복 시스템
- 정타 **25글자**마다 자동으로 HP **+10** 회복

### 디버프 시스템 (4종)
콤보 1회당 디버프 게이지 **2.5** 충전, 게이지 100 도달 시 자동 발동

| 키 | 디버프 | 효과 | 지속시간 |
|---|--------|------|---------|
| F1 | 🌫️ 안개 (FOG) | 상대 코드 흐릿하게 | 3초 |
| F2 | ❄️ 빙결 (FREEZE) | 상대 입력 차단 | 1.5초 |
| F3 | 💥 강타 (STRIKE) | 상대 HP 즉시 -10 | 즉발 |
| F4 | 🛡️ 실드 (SHIELD) | 받는 데미지 50% 감소 | 5초 |

### 봇 AI (난이도별)
| 난이도 | 봇이름 | WPM | 정확도 | 디버프전략 |
|--------|--------|-----|--------|-----------|
| Easy | EasyBot | 30~40 | 85% | 랜덤 |
| Normal | NormalBot | 40~50 | 88% | 랜덤 |
| Hard | HardBot | 60~70 | 94% | 스마트 |

---

## 📚 코드 데이터

총 **54개**의 연습 코드:
- **언어 3종**: C, Java, Python
- **길이 3종**: short(~200자), mid(~400자), long(~600자)
- **난이도 2종**: Easy, Hard
- 조합: 3 × 3 × 2 = **18개씩 × 3개 언어 = 54개**

각 코드 객체 구조:
```js
{
  id: "c-short-easy-1",
  title: "Hello World",
  language: "C",
  length: "short",
  difficulty: "Easy",
  content: "#include <stdio.h>\n\nint main() {...}"
}
```

---

## 🏆 랭킹/등수표 시스템

### 기록 항목
- 닉네임 (1~6자, 한글/영어/숫자만)
- 언어
- 처치한 봇 수 ⭐ (가장 중요한 지표)
- 최고 콤보
- 최고 WPM
- 총 타자수
- 정확도
- 플레이 시간

### 정렬 기준
1. 처치 봇 수 (내림차순)
2. 최고 WPM (내림차순)

### 저장 방식
- **현재 원본**: localStorage 사용
- **변환 후**: 백엔드 API 연동 권장 (선택)

---

## 🎨 디자인 가이드

### 색상 (어두운 테마)
- 배경: `#0a0e1a`
- 텍스트: `#e2e8f0`
- 강조 (노랑): `#fbbf24`
- 플레이어 (파랑): `#93c5fd`, `#1e40af`
- 봇 (빨강): `#fca5a5`, `#f87171`
- 보조 (회색): `#94a3b8`, `#64748b`, `#1e293b`, `#334155`

### 폰트
- 시스템 폰트 + 한글: `'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`
- 코드: 고정폭 폰트 (monospace)

### 인터랙션
- 버튼 hover: `translateY(-1px) brightness(1.1)`
- 화면 전환: `display: none/block` (React에서는 라우팅 또는 상태로 변경)
- VS 인트로 / 카운트다운: 큰 텍스트 + 애니메이션

---

## 🏗️ React 통합 시 권장 구조

### 라우팅 (`src/routes/AppRouter.jsx`에 추가)
```
/battle                → BattlePage (모드 선택부터 시작)
```
※ 화면 간 전환은 BattlePage 내부 상태로 관리 (단일 페이지에서 화면 토글)

### 폴더 구조 제안
```
src/
├── pages/
│   └── BattlePage.jsx              # 메인 페이지 (화면 상태 관리)
└── components/
    └── battle/
        ├── ModeSelectScreen.jsx    # 1. 모드 선택
        ├── LobbyScreen.jsx         # 2. 일반 모드 로비
        ├── RankingLobbyScreen.jsx  # 3. 랭킹 모드 로비
        ├── VsIntroScreen.jsx       # 4. VS 인트로 + 카운트다운
        ├── BattleScreen.jsx        # 5. 배틀 화면 (메인 게임)
        ├── ResultScreen.jsx        # 6. 일반 모드 결과
        ├── RankingResultScreen.jsx # 7. 랭킹 모드 결과
        ├── RankingsViewScreen.jsx  # 8. 등수표 보기
        ├── PlayerPanel.jsx         # 배틀 화면 내 플레이어/봇 패널
        ├── DebuffSlot.jsx          # 디버프 슬롯 컴포넌트
        ├── ComboLabel.jsx          # 콤보 라벨 표시
        └── data/
            ├── battleConstants.js  # HP, 콤보, 디버프 상수
            ├── battleCodes.js      # 54개 코드 데이터
            └── botAI.js            # 봇 AI 로직
```

### 보안 / 라우트 보호
- `/battle` 라우트는 **ProtectedRoute로 감싸기** (로그인 필수)
- Header 컴포넌트(`src/components/common/Header.jsx`)에 **"⚔️ 배틀"** 메뉴 링크 추가

---

## 📝 작업 시 유의사항

### 코드 변환 시 주의점
1. **Vanilla JS DOM 조작 → React state**로 변환
   - `getElementById`, `classList.add/remove` 등 → `useState`, 조건부 렌더링
2. **인라인 `<style>` → Tailwind CSS** 클래스로 변환
3. **`setTimeout`, `setInterval`** → `useEffect` 안에서 관리하고 정리(cleanup) 필수
4. **이벤트 리스너** (`document.addEventListener`) → `useEffect`로 등록/해제
5. **localStorage 접근** → 그대로 유지 또는 백엔드 API로 마이그레이션

### 기능 우선순위 (단계별 구현 추천)
1. **1단계 (MVP)**: 모드 선택 → 로비 → 배틀(타이핑/HP) → 결과 (디버프 제외)
2. **2단계**: 콤보, 회복 시스템 추가
3. **3단계**: 디버프 4종 시스템 추가
4. **4단계**: 봇 AI 정교화, VS 인트로/카운트다운 애니메이션
5. **5단계**: 랭킹 모드, 등수표

### 백엔드 연동 (선택 / 추후)
랭킹 점수를 서버에 저장하려면 백엔드에 다음 API 추가 필요:
- `POST /battle/rankings` - 랭킹 등록
- `GET /battle/rankings` - 등수표 조회
- 기존 `models.py`에 `BattleRanking` 모델 추가
- 일단은 localStorage로 구현 후 추후 마이그레이션 권장

---

## 🎯 UI/이펙트 개선 아이디어 (선택)

- 데미지 받을 때 화면 흔들림 효과 (shake animation)
- 콤보 라벨 등장 시 펑 터지는 파티클 이펙트
- 디버프 발동 시 화면 전체 잠깐 색 변화
- 승리 시 폭죽 / 패배 시 화면 어두워짐
- HP 바 색상 변화 (50% 이하 노랑, 25% 이하 빨강 + 깜빡임)
- 봇 타이핑할 때 커서 깜빡임 효과
- 사운드 이펙트 (타격, 콤보, 승리 등)

---

## ✅ 완성 체크리스트

- [ ] `/battle` 라우트 등록 (ProtectedRoute로 보호)
- [ ] Header에 "배틀" 메뉴 추가
- [ ] 7개 화면 컴포넌트 모두 구현
- [ ] 54개 코드 데이터 이전 완료
- [ ] 봇 AI 3난이도 동작 확인
- [ ] 디버프 4종 정상 작동
- [ ] 콤보 + 회복 시스템 작동
- [ ] 랭킹 모드 무한 진행 + 점점 강해지는 봇
- [ ] 등수표 (localStorage 또는 백엔드)
- [ ] Tailwind CSS 변환 완료
- [ ] 모바일 반응형 확인 (선택)
- [ ] 기존 디자인 시스템과 통일감 확인

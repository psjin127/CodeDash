# CodeDash Battle 진행 상황

> 마지막 업데이트: 2026-05-11
> 브랜치: `feature/battle-game`

---

## ✅ 완료된 단계 (0 ~ 5-3, +라우팅·디자인 통합)

| 단계 | 내용 | 커밋 해시 |
|---|---|---|
| 0 | 작업용 문서 + 원본 게임 파일 | `55de719` |
| 0 | 게임 데이터 및 상수 파일 (`battleConstants.js`, `battleCodes.js`) | `ed272a3` |
| 1 | 배틀 페이지 빈 껍데기 + `/battle` 라우트 | `88af2aa` |
| 1 | UI 색상 팔레트 토큰화 (`battleColors.js`) | `2d0e8e9` |
| 2 | 모드 선택 + 랭킹 로비 화면 | `7c5c33f` |
| 2 | 일반 모드 로비 화면 | `c4079bd` |
| 3-A | VS 인트로 + 카운트다운 화면 | `5ba54e7` |
| 3-B | 메인 게임 화면 (타이핑/HP/봇/타이머/종료) + 가로 스크롤바 픽스 | `9be21ae` |
| 3-C ①+② | 콤보 시스템 (5/10/20/30, multiplier 1.5~6.0) + 25정타마다 +10 회복 | `8114c8d` |
| 3-C ③ | 실시간 WPM (사람·봇, 매초 갱신) | `e4f4f85` |
| 3-C ④ | 데미지 텍스트 효과 (-N 빨강 / +N 초록 떠오름) | `061fd75` |
| 3-D-1 | 디버프 게이지바 + F1~F4 슬롯 UI | `2621d11` |
| 3-D-2 | 디버프 효과 4종 + 자동 발동 (FOG/FREEZE/STRIKE/SHIELD) | `3d4cb1e` |
| 3-D-3 | 디버프 상호작용 + 봇 AI (SHIELD 감소, FREEZE 차단, debuffUseRate) | `c71f1da` |
| 4 | 결과 화면 (사람/봇 통계 비교) | `864e1f5` |
| 5-1 | 랭킹 세션 메커니즘 (봇 연속 처치, BotDownNotice, HP+20 회복, 콤보 유지) | `4463ce0` |
| 5-2 | 랭킹 결과 화면 + localStorage 등수표 (TOP 10, 닉네임 등록, 본인 강조) | `a4b67e0` |
| 라우팅 | 메인-배틀 페이지 라우팅 연결 (Header 링크 + HomePage 카드 + ProtectedRoute) | `f67b356` |
| 디자인 | 배틀 페이지 메인 사이트 디자인 통합 (라이트 톤 + PracticeListPage 패턴 + 화면별 헤더) | `ec4bd49` |
| 부가 | 랭킹 모드 로비에서 등수표 모달 미리보기 기능 (RankingsModal) | `0ca583b` |
| 5-3 백엔드 | 배틀 랭킹 백엔드 모델 + API (BattleRanking, POST/GET /battle/rankings) | `f358350` |
| 5-3 프론트 | 배틀 랭킹 백엔드 연동 (localStorage → API, RankingResultScreen·RankingsModal) | `7e3417f` |
| 부가 | Practice 페이지 미니게임 카드에서 모드별 직접 진입 가능 | `04f5cfa` |

**현재 상태**: `feature/battle-game` 브랜치, origin보다 **25 commits ahead**, working tree clean. **단계 5-3까지 완료 — 배틀 게임 핵심 기능 100% 완성** ✅. **push 보류** (조장 확인 후 일괄 push 예정).

---

## 📁 누적 파일 구조 (배틀 디렉토리)

```
src/components/battle/
├── BattleScreen.jsx       — 메인 게임 (HP/콤보/회복/WPM/디버프/타이머/종료)
├── CodeArea.jsx           — char별 렌더링 + fog/frozen 시각 효과
├── PlayerPanel.jsx        — 아바타·이름·HP·DEBUFF바·CodeArea·통계·ShieldBadge·DamageText
├── DamageText.jsx         — -N/+N 떠오름 (HP delta 자동 감지)
├── DebuffSlots.jsx        — F1~F4 4개 슬롯 + 힌트
├── DebuffNotice.jsx       — 화면 중앙 발동 popup
├── BotDownNotice.jsx      — 봇 처치 알림 (랭킹 모드, 노란 톤, 1.2초)
├── ShieldBadge.jsx        — 패널 우측 상단 카운트다운
├── ResultScreen.jsx       — 결과 화면 (VERDICT + 6종 stat 비교 + 액션)
├── RankingResultScreen.jsx — 랭킹 결과 (hero + 5종 stat + 닉네임 + 등수표 TOP 10) — 5-3에서 API 연동
├── RankingsModal.jsx      — 랭킹 로비 등수표 미리보기 모달 (ESC/오버레이/X 닫기) — 5-3에서 API 연동
├── battleHelpers.js       — getComboInfo, calculateCorrectDamage, calculateWpm,
│                            chooseSmartDebuff, calculateAccuracy, formatBattleDuration,
│                            getRankingBotStats, pickNextRankingCode
├── battleColors.js        — 라이트 외부 + 어두운 게임 두 팔레트 (메인 사이트 통합)
├── ModeSelectScreen.jsx   — row 패턴 카드 (디자인 통합)
├── LobbyScreen.jsx        — 섹션 박스 + 가로 카드 그리드 (디자인 통합)
├── RankingLobbyScreen.jsx — row 패턴 카드 + "랭킹 확인" 버튼 (모달 트리거)
├── VsIntroScreen.jsx      — (이전 작업)
└── data/
    ├── battleConstants.js — INITIAL_HP, COMBO_THRESHOLDS, DEBUFFS, BOT_DIFFICULTIES,
    │                       RANKING_BOT_KILL_HEAL
    └── battleCodes.js     — 언어별 타이핑 코드 풀

src/pages/BattlePage.jsx   — 8개 화면 라우팅 (mode-select, lobby, ranking-lobby,
                              vs-intro, battle, rank-bot-down, result, ranking-result)
                            + location.state.initialMode 받아 자동 진입 (Practice 카드용)

src/api/
└── battleApi.js          — 백엔드 랭킹 API (createRanking, getRankings)

src/utils/
└── rankingStorage.js     — DEPRECATED. 5-3 백엔드 마이그레이션 후 닉네임 hint
                            (getLastNickname/setLastNickname)만 사용 중.
                            loadRankings/saveRanking은 더 이상 import되지 않음.
```

---

## 🎯 다음 단계 — 단계 5: 랭킹 모드

원본 demo HTML(`codedash_battle_demo_7.html` 2784~3013줄) 분석 완료. 3단계로 분할 진행 중.

### 5-1: 랭킹 세션 메커니즘 ✅ 완료 (커밋 `4463ce0`)

**목표**: 사람 HP가 0 될 때까지 봇을 연속으로 격파하는 세션 모드 구현.

**핵심 동작**:
- 봇 처치 시 다음 봇(점진 강화) + 새 코드로 즉시 재시작
- 사람 HP는 **누적 유지** (회복 X)
- 사람 cursor·콤보·현재 통계는 리셋 (새 코드니까)
- maxCombo·totalKeys·correctCount는 세션 누적 통계로 별도 보관
- 봇은 매번 완전 리셋 (HP 100 + 새 봇 stats)

**구현 설계**:
- 봇 처치 시 **BattleScreen 자체를 unmount/remount** (key 변경 — 사람 HP는 prop으로 전달)
- `BattleScreen`에 `initialYouHp` prop 추가 (기본 INITIAL_HP)
- `BattlePage`가 mode === "RANKING" 분기 처리

**작업 파일**:
- **수정**: `src/components/battle/battleHelpers.js`
  - `getRankingBotStats(botIdx)` — N번째 봇 동적 stats (`WPM = 30 + 3*botIdx`, `accuracy = min(0.99, 0.80 + 0.01*botIdx)` 등)
  - `pickNextRankingCode(language, usedCodeIds, botIdx, codePool)` — 사용 안 한 코드 우선, 봇 idx 따라 난이도 필터
- **수정**: `src/components/battle/BattleScreen.jsx`
  - `initialYouHp` prop 추가, `createInitialPlayer(initialHp)` 인자화
- **수정**: `src/pages/BattlePage.jsx` (큰 변경)
  - `rankingSession` state 추가 (botsKilled, currentBotIdx, peakCombo, peakWpm, totalKeystrokes, totalCorrect, sessionStart, usedCodeIds, currentCode, currentYouHp)
  - `handleRankingStart`에서 ranking 초기화 + 첫 봇/코드 준비
  - `handleBattleComplete`에서 mode === "RANKING" 분기:
    - `stats.you.hp > 0` → 봇 처치 → 통계 누적 → 다음 봇/코드 준비 → BattleScreen remount (key++)
    - `stats.you.hp === 0` → 통계 누적 → 결과 화면 (`screen = "ranking-result"`)
  - 'rank-bot-down' 화면 (1.2초 transient): "BOT N DOWN!" 알림
- **신규**: `src/components/battle/BotDownNotice.jsx`
  - "BOT N DOWN!" 알림 (디자인은 DebuffNotice 참고, 노란색 톤)

**검증 결과**: 사용자 브라우저 검증 모두 통과 ✅

**확정된 결정사항**:
- 봇 인덱스 1부터 시작 (UI "BOT N DOWN!"의 N과 stats 공식 botIdx 일치)
- 봇 stats 공식: `WPM = 30 + 3*N`, `accuracy = min(0.99, 0.80 + 0.01*N)`, `botIdx >= 5`부터 Hard tier (smart 디버프, jitter 80)
- 코드 풀 단계별 필터: `botIdx 1~2 Easy` / `3~4 Easy+Hard` / `5+ Hard만`
- 코드 풀 소진 시 `usedCodeIds` 리셋 후 재사용 (`pickNextRankingCode` 반환에 `resetUsed` 포함)
- BotDownNotice 1.2초 표시 후 자동 다음 봇 전환
- BattleScreen에 `customBotStats`/`initialYouHp`/`initialYouCombo` prop 추가 (NORMAL 모드 기본값으로 호환)
- 사람 HP 0 도달 시 임시로 result 화면 재활용 + console.log (5-2에서 ranking-result로 교체 예정)
- handleRetry RANKING 분기 → 새 세션 시작 (무한 사망 루프 픽스)

**검증 후 추가된 동작 (사용자 요청)**:
- 봇 처치 시 다음 봇 시작 전 사람 HP **+20 회복** (cap INITIAL_HP=100)
- 봇 처치 시 사람 **콤보 유지** (다음 봇 시작 시 `combo` + `maxCombo` 그대로 인계)
- 새 상수: `RANKING_BOT_KILL_HEAL = 20` (`battleConstants.js`)
- BattleScreen 새 prop: `initialYouCombo`
- `buildStats`에 `combo` 필드 추가 (다음 게임 콤보 인계용)

**작업한 파일** (커밋 `4463ce0`):
- M `src/components/battle/BattleScreen.jsx` — 5군데 (prop·인자·deps·buildStats)
- M `src/components/battle/battleHelpers.js` — `getRankingBotStats`·`pickNextRankingCode` 추가
- M `src/components/battle/data/battleConstants.js` — `RANKING_BOT_KILL_HEAL` 추가
- M `src/pages/BattlePage.jsx` — 랭킹 분기 + handlers + retry 픽스
- A `src/components/battle/BotDownNotice.jsx` — 신규 75줄

### 5-2: 랭킹 결과 화면 + localStorage 등수표 ✅ 완료 (커밋 `a4b67e0`)

**범위 변경 (사용자 결정)**: 원래 계획은 등수표 placeholder + 5-3 백엔드 일괄. 사용자 결정 C로 5-2에서 localStorage 등수표 실제 작동, 5-3에서 백엔드 마이그레이션 + localStorage 폐기로 변경.

**검증 결과**: 사용자 브라우저 검증 모두 통과 ✅

**확정된 결정사항**:
- 등수표 = localStorage 기반 (`battle.rankings`), 5-3에서 백엔드로 마이그레이션 후 폐기
- 정렬: `botsKilled` 내림 → 동률 시 `peakWpm` 내림 (BATTLE_GAME.md 명시)
- 표시: 언어 통합 TOP 10 (언어는 컬럼으로 표시)
- 닉네임: 1~6자, 한글(가~힣)+영문+숫자, 정규식 `/^[가-힣a-zA-Z0-9]{1,6}$/`
- 한 세션 1회 등록 (등록 후 버튼 disabled + "등록 완료 ✓")
- 다음 세션 자동 입력: `battle.lastNickname`에 마지막 닉네임 저장
- 본인 행 강조: 등록 직후 영구 노란 배경 (페이드 X)
- stat 레이아웃: 처치 봇 수 80px 노란 hero + 5종 stat 2x3 grid (시간 span 2 풀폭)
- peakWpm 계산: 5-1 방식 유지 (한 판 종료 시점 비교)

**작업한 파일** (커밋 `a4b67e0`, +447/-6):
- A `src/utils/rankingStorage.js` — `loadRankings`/`saveRanking`/`getLastNickname`/`setLastNickname`
- A `src/components/battle/RankingResultScreen.jsx` — hero + stat + 닉네임 + 등수표 + 액션
- M `src/pages/BattlePage.jsx` — `ranking-result` 분기 + `setScreen` 교체 + console.log 제거

### 5-3: 닉네임 등록 + 등수표 — 백엔드 연동 ✅ 완료 (커밋 `f358350` + `7e3417f`)

**목표**: 세션 결과를 백엔드에 저장하고 통합 등수표 조회. localStorage 폐기 + 마이그레이션.

**검증 결과**: 사용자 브라우저 + Swagger 검증 모두 통과 ✅ (테스트 1~6 시나리오)

**확정된 결정사항**:
- BattleRanking 모델: `user_id` FK + `ON DELETE CASCADE` (회원 탈퇴 시 랭킹 자동 삭제)
- 저장 API: 로그인 필수 (`POST /battle/rankings` — JWT)
- 조회 API: 인증 불필요 (`GET /battle/rankings?language=...&limit=10` — 공개 등수표)
- 기록 정책: 매번 새 row 추가 (사용자별 최고만 유지 X, TOP N 정렬로 자동 노출)
- localStorage 마이그레이션: 폐기 + 기존 데이터 무시 (단, 닉네임 hint는 편의 위해 유지)
- 닉네임 중복 허용 (한 사용자 여러 번 + 다른 사용자 같은 닉네임 가능)
- 백엔드 정렬 + LIMIT 10, 동률 시 `bots_killed desc → peak_wpm desc`
- 에러 처리: 안내 메시지 + 재시도 (fallback 없음)
- DB 마이그레이션: `models.Base.metadata.create_all()` 자동 생성 (수동 SQL 불필요)

**작업한 파일**:
- 백엔드 (커밋 `f358350`, +128/-2):
  - M `CodeDash-Backend/models.py` — `User.battle_rankings` relationship + `BattleRanking` 클래스
  - M `CodeDash-Backend/schemas.py` — `BattleRankingCreate`/`BattleRankingResponse`
  - M `CodeDash-Backend/main.py` — POST/GET `/battle/rankings` 라우트
- 프론트 (커밋 `7e3417f`, +133/-34):
  - A `src/api/battleApi.js` — `createRanking`/`getRankings` (snake_case ↔ camelCase 정규화)
  - M `src/components/battle/RankingResultScreen.jsx` — localStorage → API (5군데 Edit)
  - M `src/components/battle/RankingsModal.jsx` — localStorage → API (loading/error 4분기)

---

### 5-4 (추가): 마이페이지 배틀 섹션 ⏭️ 다음 작업

**목적**: 마이페이지에서 본인 배틀 기록 + 랭킹 위치 확인. 캡스톤 발표 어필 + 사용자 동기 부여.

**UI 구성** (3개 섹션, 액션 버튼 X — 정보 표시만)

섹션 1 — 통계 카드 4개 가로 그리드 (`bg-gray-50` 카드, 데스크탑 4열 / 모바일 2열):
- 총 도전 횟수 / 최고 처치 봇 / 최고 콤보 / 최고 WPM

섹션 2 — 나의 랭킹 위치 (큰 카드 박스):
- 언어별 행 3개 (C 파랑 / Python 초록 / Java 주황 좌측 보더)
- 원형 순위 뱃지: 3등 이내 amber 강조, 4등 이상 회색
- "상위 N%" + "N 봇 처치" + "WPM N · ×N"

섹션 3 — 최근 도전 기록 (최근 4~5개):
- 언어 색상 점 + 언어명 + 상대 시간 (방금 전, 2시간 전 등)
- 봇 N | WPM N | 최고 기록 뱃지 (있을 시 `bg-green-50`)

**필요한 백엔드 API 3개 신규** (BattleRanking 활용):
- `GET /battle/my-stats` — 인증 필수, 본인 통계 4종 집계 (total_challenges, max_bots_defeated, max_combo, max_wpm)
- `GET /battle/my-rankings` — 인증 필수, 언어별 본인 순위 + percentile + 최고 기록 + total_players
- `GET /battle/my-recent?limit=5` — 인증 필수, 최근 N개 도전 (id, language, bots_defeated, peak_wpm, peak_combo, created_at, is_personal_best)

**프론트엔드 작업**:
- 신규: `src/components/mypage/BattleSection.jsx`
- 수정: `src/pages/MyPage.jsx` — BattleSection 통합 (기존 섹션 영향 X)
- 수정: `src/api/battleApi.js` — `getMyStats`/`getMyRankings`/`getMyRecent` 3개 함수 추가

**Level 3 자율** — 백엔드 작업 사전 확인 필수.

**남은 5-4 결정 사항** (작업 시작 시 확정):
- [ ] 마이페이지 안의 BattleSection 위치 (상단 / 중단 / 하단)
- [ ] 통계가 0건일 때 처리 (빈 상태 안내문 vs 카드 그대로 0 표시)
- [ ] 랭킹 위치 없는 언어 처리 (도전 안 한 언어는 "참가 없음" vs 행 자체 숨김)
- [ ] 최근 도전 "전체보기" 버튼 동작 (별도 화면 / 모달 / 페이지네이션)
- [ ] is_personal_best 판정 기준 (해당 언어 최고만 / 전체 최고 / 시간순 최근만)

---

## 🔧 현재 자율 권한 (메모리 저장됨)

`battle-level4-temporary.md` 메모리:
- 단계 5-3까지 완료 → **Level 4 자동 종료, Level 3로 복귀** ✅
- 5-4 마이페이지 작업도 백엔드 포함이라 Level 3 유지
- 백엔드 파일 수정 사전 확인 필수
- 자동 종료 조건: 위험·예상 못 한 큰 변경 감지 시

---

## 🔁 다음 세션 복귀 프롬프트 (그대로 복사)

```
배틀 게임 작업 이어가자. 
프로젝트 루트의 BATTLE_PROGRESS.md 읽고 현재 상황 파악해줘.

기억해야 할 것:
- 단계 0~5-3 완료 + 라우팅/디자인 통합 + 미니게임 카드 (커밋 04f5cfa까지)
- 배틀 게임 핵심 기능 100% 완성 ✅
- feature/battle-game 브랜치, origin보다 25+ commits ahead (push 보류 — 조장 확인 후 일괄 push 예정)
- Level 3 자율 (5-3 완료로 Level 4 종료)
- 다음은 5-4 마이페이지 배틀 섹션 (백엔드 API 3개 + BattleSection.jsx)
- 5-4 시작 전 결정사항이 BATTLE_PROGRESS.md "남은 5-4 결정 사항" 섹션에 정리돼있음

먼저 git status로 working tree 깨끗한지 확인하고,
단계 5-4 진행 여부와 결정사항 검토부터 시작해줘.
```

---

## 📊 push 결정용: 장단점

### push 했을 때 좋은 점
- ✅ **백업** — 로컬 디스크 사고나 브랜치 실수로 14개 커밋이 날아가는 위험 제거
- ✅ **팀원 공유** — 캡스톤 팀원이 진행 상황 확인 가능 (코드 리뷰, 피드백)
- ✅ **PR 준비** — 단계 5까지 끝나고 main 머지할 때 이미 origin에 올라가 있어 빠름
- ✅ **다른 기기에서 작업** — 다른 PC/노트북에서 이어가기 가능
- ✅ **GitHub Actions/CI** — 빌드 검증·린트 자동 실행 (설정돼 있다면)

### push 미루는 게 좋은 점
- ⚠️ **단계 5 완료 후 한 번에 push** — origin 히스토리가 더 깔끔 (의미 단위 묶음)
- ⚠️ **rebase/squash 가능성** — 14개 커밋을 main 머지 전에 정리하고 싶다면 push 전이 자유로움
- ⚠️ **혹시 회귀 발견 시 fix 커밋 추가하면 origin에 안 보여줘도 됨** — 깔끔한 PR 준비 가능
- ⚠️ **팀원 작업과 충돌 위험** — main에 다른 변경이 들어왔을 때 rebase 필요할 수 있음

### 추천
- 캡스톤 협업 + 25+ commits ahead + **단계 5-3까지 완료** = **push 강력 추천** (백업 + 공유 + PR 준비)
- 단, 팀에 "feature/battle-game은 아직 작업 중, 머지 X" 공지 필수
- rebase 필요성 작음 — 의미 단위로 잘 나눠진 커밋이라 그대로 PR 가능

**현재 상태**: push 보류 중. 사용자가 조장 확인 후 일괄 push 결정 예정 (단계 5 완성까지 로컬에서만 진행).

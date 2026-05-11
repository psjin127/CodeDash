// CodeDash Battle - 게임 헬퍼 함수
// 원본: codedash_battle_demo_7.html (getComboInfo 1961~1966, calculateCorrectDamage 1968~1976)
// 단계 3-C(콤보 시스템)에서 신설. 이후 단계에서 wpmToInterval, getHpColor 등도 이 파일로 모을 예정.

import { COMBO_THRESHOLDS, CORRECT_DAMAGE } from "./data/battleConstants";

// 현재 콤보가 속한 tier 정보 반환 — { combo, multiplier, label, level }
// COMBO_THRESHOLDS는 큰 값부터 정렬돼 있으므로 첫 매칭 반환
export const getComboInfo = (combo) => {
  for (const tier of COMBO_THRESHOLDS) {
    if (combo >= tier.combo) return tier;
  }
  return COMBO_THRESHOLDS[COMBO_THRESHOLDS.length - 1];
};

// 정타 시 데미지 계산 — 콤보 multiplier 적용 후 소수 1자리 반올림
//   예) combo 0  → 0.5,  combo 5 → 0.75 → 0.8,  combo 10 → 1.25 → 1.3,
//       combo 20 → 2.0,  combo 30 → 3.0
// 반환: { damage, multiplier, level, label }
export const calculateCorrectDamage = (combo) => {
  const info = getComboInfo(combo);
  return {
    damage: Math.round(CORRECT_DAMAGE * info.multiplier * 10) / 10,
    multiplier: info.multiplier,
    level: info.level,
    label: info.label,
  };
};

// 실시간 WPM 계산 — 원본 demo.html 2587~2589줄
//   WPM 표준: 1단어 = 5타. (정타수 / 5) / 경과 분
//   초반 3초 미만은 0으로 표시 (초반 노이즈 회피, 양쪽 패널 동기화)
export const calculateWpm = (correctCount, elapsedSec) => {
  if (elapsedSec < 3) return 0;
  const elapsedMin = elapsedSec / 60;
  return Math.round((correctCount / 5) / elapsedMin);
};

// 디버프 자동 선택 — 원본 demo.html chooseSmartDebuff 2497~2510줄
//   1순위: 상대 HP < 12 → STRIKE 마무리
//   2순위: 내 HP < 30 → SHIELD 방어
//   3순위: FOG/FREEZE/SHIELD 중 랜덤 (강타 제외)
// 사람과 봇이 동일하게 사용. 봇의 random 전략은 BattleScreen에서 별도 분기.
export const chooseSmartDebuff = (meHp, opponentHp) => {
  if (opponentHp < 12) return "STRIKE";
  if (meHp < 30) return "SHIELD";
  const pool = ["FOG", "FREEZE", "SHIELD"];
  return pool[Math.floor(Math.random() * pool.length)];
};

// 정확도(%) 계산 — 원본 demo.html 2718~2720줄
export const calculateAccuracy = (correctCount, totalKeys) =>
  totalKeys > 0 ? Math.round((correctCount / totalKeys) * 100) : 0;

// 게임 시간 포맷 — "X초" 또는 "X분 Y초" (원본 demo.html ranking-duration 형식 참고)
export const formatBattleDuration = (sec) => {
  if (sec < 60) return `${sec}초`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}분 ${s}초`;
};

// 랭킹 모드 봇 stats 동적 계산 — botIdx는 1부터 시작 (UI "BOT N DOWN!"의 N과 일치)
//   WPM = 30 + 3*botIdx, accuracy = min(0.99, 0.80 + 0.01*botIdx)
//   예) Bot 1: WPM 33, accuracy 81% / Bot 5: WPM 45, accuracy 85% (Hard tier 진입)
// debuffStrategy/intervalJitter는 BOT_DIFFICULTIES Hard/Easy 기준값을 단계별로 재사용
export const getRankingBotStats = (botIdx) => {
  const wpmBase = 30 + 3 * botIdx;
  const accuracy = Math.min(0.99, 0.80 + 0.01 * botIdx);
  // botIdx >= 5부터 Hard tier 행동 (smart 디버프, 작은 jitter)
  const useHardTier = botIdx >= 5;
  return {
    name: `Lv.${botIdx}`,
    botName: `Bot Lv.${botIdx}`,
    description: `${botIdx}번째 도전자`,
    wpmMin: wpmBase - 2,
    wpmMax: wpmBase + 5,
    accuracy,
    intervalJitter: useHardTier ? 80 : 150,
    debuffUseRate: 1.0,
    debuffStrategy: useHardTier ? "smart" : "random",
  };
};

// 랭킹 모드 다음 코드 선택
//   - botIdx 1~2: Easy 코드만
//   - botIdx 3~4: Easy + Hard 모두
//   - botIdx 5+ : Hard 코드만
//   - usedCodeIds에 없는 코드 우선, 모두 소진되면 풀 전체 재사용 (resetUsed=true 신호)
// 반환: { code, resetUsed } — resetUsed=true면 호출 측에서 usedCodeIds 비워야 함
export const pickNextRankingCode = (language, usedCodeIds, botIdx, codePool) => {
  const langPool = codePool.filter((c) => c.language === language);
  const difficultyFilter = (c) => {
    if (botIdx <= 2) return c.difficulty === "Easy";
    if (botIdx <= 4) return true;             // Easy + Hard 모두
    return c.difficulty === "Hard";
  };
  const tierPool = langPool.filter(difficultyFilter);
  // 안전망: 언어×난이도 조합에 코드가 0개면 언어 풀 전체로 fallback
  const finalPool = tierPool.length > 0 ? tierPool : langPool;

  const remaining = finalPool.filter((c) => !usedCodeIds.includes(c.id));
  if (remaining.length > 0) {
    return {
      code: remaining[Math.floor(Math.random() * remaining.length)],
      resetUsed: false,
    };
  }
  // 풀 소진 → 리셋 신호 + 전체에서 다시 선택
  return {
    code: finalPool[Math.floor(Math.random() * finalPool.length)],
    resetUsed: true,
  };
};

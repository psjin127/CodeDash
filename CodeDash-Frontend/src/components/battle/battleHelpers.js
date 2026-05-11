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

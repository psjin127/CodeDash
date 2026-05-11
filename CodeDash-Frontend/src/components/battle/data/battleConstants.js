// CodeDash Battle - 게임 상수
// 원본: codedash_battle_demo_7.html (947~993줄)

// HP / 데미지
export const INITIAL_HP = 100;
export const CORRECT_DAMAGE = 0.5;
export const MISTAKE_DAMAGE = 2;

// 콤보 임계값 (큰 값부터 검사)
export const COMBO_THRESHOLDS = [
  { combo: 30, multiplier: 6.0, label: "PERFECT!", level: 4 },
  { combo: 20, multiplier: 4.0, label: "AMAZING!", level: 3 },
  { combo: 10, multiplier: 2.5, label: "GREAT!",   level: 2 },
  { combo: 5,  multiplier: 1.5, label: "GOOD!",    level: 1 },
  { combo: 0,  multiplier: 1.0, label: "",         level: 0 },
];

// 디버프 게이지
export const DEBUFF_GAUGE_MAX = 100;
export const DEBUFF_GAUGE_PER_COMBO = 2.5;

// 회복 시스템
export const HEAL_INTERVAL = 25;   // N글자 정타마다
export const HEAL_AMOUNT = 10;     // 회복량

// 랭킹 모드 — 봇 처치 시 다음 봇으로 넘어갈 때 사람 HP 회복량 (단, INITIAL_HP 초과 X)
export const RANKING_BOT_KILL_HEAL = 20;

// 디버프 4종
export const DEBUFFS = {
  FOG:    { id: "FOG",    name: "안개", icon: "🌫️", duration: 3000, hotkey: "F1", color: "#94a3b8" },
  FREEZE: { id: "FREEZE", name: "빙결", icon: "❄️", duration: 1500, hotkey: "F2", color: "#38bdf8" },
  STRIKE: { id: "STRIKE", name: "강타", icon: "💥", duration: 0, instantDamage: 10, hotkey: "F3", color: "#f87171" },
  SHIELD: { id: "SHIELD", name: "실드", icon: "🛡️", duration: 5000, damageReduction: 0.5, hotkey: "F4", color: "#fbbf24" },
};
export const HOTKEY_TO_DEBUFF = { F1: "FOG", F2: "FREEZE", F3: "STRIKE", F4: "SHIELD" };

// 봇 난이도 3종
export const BOT_DIFFICULTIES = {
  EASY: {
    name: "Easy", botName: "EasyBot",
    description: "초보자도 이길 수 있어요",
    wpmMin: 30, wpmMax: 40, accuracy: 0.85, intervalJitter: 200,
    debuffUseRate: 0.5, debuffStrategy: "random",
  },
  NORMAL: {
    name: "Normal", botName: "NormalBot",
    description: "조금 익숙해진 코더",
    wpmMin: 40, wpmMax: 50, accuracy: 0.88, intervalJitter: 150,
    debuffUseRate: 1.0, debuffStrategy: "random",
  },
  HARD: {
    name: "Hard", botName: "HardBot",
    description: "잘 치는 코더",
    wpmMin: 60, wpmMax: 70, accuracy: 0.94, intervalJitter: 80,
    debuffUseRate: 1.0, debuffStrategy: "smart",
  },
};

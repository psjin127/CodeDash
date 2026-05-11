// CodeDash Battle - UI 색상 팔레트
// 원본: codedash_battle_demo_7.html CSS 및 BATTLE_GAME.md 디자인 가이드
// 모든 배틀 컴포넌트는 인라인 style에서 이 객체를 사용
// (단계 4 이후 tailwind.config.js로 마이그레이션 예정)

export const COLORS = {
  // 배경
  bg: "#0a0e1a",           // 메인 다크 배경
  surface: "#1e293b",      // 카드/패널 배경
  border: "#334155",       // 보더 (기본)
  borderHover: "#475569",  // 보더 (hover/dashed)

  // 텍스트
  text: "#e2e8f0",         // 메인 텍스트
  textMuted: "#94a3b8",    // 보조 텍스트 (subtitle 등)
  textDim: "#64748b",      // 더 흐린 텍스트 (작은 안내문)
  textLight: "#cbd5e1",    // 약간 밝은 보조 (rule-item 등)

  // 강조 (노란색)
  accent: "#fbbf24",       // 메인 강조 (제목, 선택됨, 시작 버튼)
  accentDark: "#422006",   // 노란 버튼 위에 올라가는 진한 텍스트

  // 플레이어 (파란색)
  player: "#93c5fd",       // 플레이어 이름
  playerDark: "#1e40af",   // primary 버튼 배경

  // 봇 (빨간색)
  bot: "#fca5a5",          // 봇 이름
  botStrong: "#f87171",    // 강조된 봇 색상 (HP 경고 등)
};

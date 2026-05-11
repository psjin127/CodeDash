// CodeDash Battle - UI 색상 팔레트 (단계 5 이후 메인 사이트 통합)
// 두 세트: 라이트 외부 화면(로비/결과/모달) + 어두운 게임 화면(배틀/VS/봇처치)
// 메인 사이트 톤(slate-50/white, blue-700)과 일관성 유지하되 강조는 게임 trophy amber.

export const COLORS = {
  // ===== 라이트 외부 화면용 (mode-select, lobby, ranking-lobby, ResultScreen, RankingResultScreen, BotDownNotice 배경 등) =====
  bg: "#f8fafc",           // slate-50  메인 배경
  surface: "#ffffff",      // white     카드/패널
  border: "#e2e8f0",       // slate-200 기본 보더
  borderHover: "#cbd5e1",  // slate-300 hover/dashed

  // 텍스트
  text: "#0f172a",         // slate-900 메인
  textMuted: "#475569",    // slate-600 보조 (subtitle 등)
  textDim: "#64748b",      // slate-500 흐린 (작은 안내문)
  textLight: "#334155",    // slate-700 약간 진한 보조

  // 강조 (amber — 게임 trophy 느낌, 메인 사이트 파란과 명확히 구분)
  accent: "#f59e0b",       // amber-500 메인 강조 (제목, 선택됨, 시작 버튼)
  accentDark: "#ffffff",   // amber 버튼 위 텍스트는 흰색 (대비)
  accentSoft: "#fef3c7",   // amber-100 hover/배경 강조

  // 플레이어 (파란 — 메인 사이트와 일치)
  player: "#2563eb",       // blue-600 플레이어 이름
  playerDark: "#1e3a8a",   // blue-900 진한 강조

  // 봇 (빨간 — 대결 구도)
  bot: "#dc2626",          // red-600 봇 이름
  botStrong: "#ef4444",    // red-500 강조 (HP 경고 등)

  // ===== 어두운 게임 화면용 (BattleScreen, VsIntroScreen, rank-bot-down 배경) =====
  // 게임 몰입감을 위해 짙은 톤 유지. 위 player/bot/accent는 게임 화면에서도 그대로 사용.
  gameBg: "#0f172a",       // slate-900 게임 배경
  gameSurface: "#1e293b",  // slate-800 게임 카드/패널
  gameBorder: "#334155",   // slate-700 게임 보더
  gameText: "#e2e8f0",     // slate-200 게임 메인 텍스트
  gameTextMuted: "#94a3b8",// slate-400 게임 보조 텍스트
  gameTextDim: "#64748b",  // slate-500 게임 흐린 텍스트
};

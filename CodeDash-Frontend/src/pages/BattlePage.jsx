// CodeDash Battle - 메인 페이지 (화면 상태 관리)
// 7개 화면을 'screen' state로 토글. URL은 /battle 하나만 유지.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

import { useState } from "react";
import ModeSelectScreen from "../components/battle/ModeSelectScreen";
import RankingLobbyScreen from "../components/battle/RankingLobbyScreen";
import { COLORS } from "../components/battle/battleColors";

const BattlePage = () => {
  // 현재 표시할 화면. 'lobby' (일반 모드 로비)는 단계 2-B에서 추가 예정.
  // 'battle', 'result', 'ranking-result', 'rankings-view'는 후속 단계에서.
  const [screen, setScreen] = useState("mode-select");

  // 사용자 선택값 (단계 2-B에서 difficulty/selectedCode 추가 예정)
  const [mode, setMode] = useState(null);          // 'NORMAL' | 'RANKING'
  const [language, setLanguage] = useState(null);  // 'C' | 'Python' | 'Java'

  // 모드 선택 → 다음 화면
  const handleSelectMode = (selectedMode) => {
    setMode(selectedMode);
    if (selectedMode === "NORMAL") {
      // 일반 모드 로비는 단계 2-B에서 구현. 일단 placeholder로.
      setScreen("placeholder");
    } else if (selectedMode === "RANKING") {
      setScreen("ranking-lobby");
    }
  };

  // 랭킹 로비 → 도전 시작 (실제 배틀은 단계 3에서)
  const handleRankingStart = (selectedLanguage) => {
    setLanguage(selectedLanguage);
    setScreen("placeholder");
  };

  // 모드 선택으로 돌아가기 (선택값 초기화)
  const handleBackToModeSelect = () => {
    setMode(null);
    setLanguage(null);
    setScreen("mode-select");
  };

  // 화면 라우팅
  if (screen === "mode-select") {
    return <ModeSelectScreen onSelectMode={handleSelectMode} />;
  }

  if (screen === "ranking-lobby") {
    return (
      <RankingLobbyScreen
        onBack={handleBackToModeSelect}
        onStart={handleRankingStart}
      />
    );
  }

  // 'placeholder' 화면 — 일반 모드 로비(단계 2-B) / 배틀 화면(단계 3) 자리
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <h1
        className="text-4xl md:text-5xl font-extrabold mb-4"
        style={{ color: COLORS.accent }}
      >
        🚧 준비 중
      </h1>
      <p className="text-base mb-2" style={{ color: COLORS.textMuted }}>
        선택값이 정상 전달되었습니다:
      </p>
      <div
        className="rounded-xl px-6 py-4 mb-8 text-sm font-mono text-left"
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          color: COLORS.textLight,
        }}
      >
        <div>mode: <span style={{ color: COLORS.accent }}>{mode ?? "(없음)"}</span></div>
        <div>language: <span style={{ color: COLORS.accent }}>{language ?? "(없음)"}</span></div>
      </div>
      <button
        onClick={handleBackToModeSelect}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:brightness-110"
        style={{
          background: COLORS.surface,
          color: COLORS.text,
          border: `1px solid ${COLORS.border}`,
        }}
      >
        ← 모드 선택으로
      </button>
    </div>
  );
};

export default BattlePage;

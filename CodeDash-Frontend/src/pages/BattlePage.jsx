// CodeDash Battle - 메인 페이지 (화면 상태 관리)
// 7개 화면을 'screen' state로 토글. URL은 /battle 하나만 유지.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

import { useState } from "react";
import ModeSelectScreen from "../components/battle/ModeSelectScreen";
import LobbyScreen from "../components/battle/LobbyScreen";
import RankingLobbyScreen from "../components/battle/RankingLobbyScreen";
import VsIntroScreen from "../components/battle/VsIntroScreen";
import { COLORS } from "../components/battle/battleColors";
import { BOT_DIFFICULTIES } from "../components/battle/data/battleConstants";

// 플레이어 이름 — 추후 로그인 사용자 컨텍스트로 대체 예정 (JWT 인증)
const PLAYER_NAME = "CodeMaster";

const BattlePage = () => {
  // 현재 표시할 화면. 'battle', 'result', 'ranking-result', 'rankings-view'는 후속 단계에서.
  const [screen, setScreen] = useState("mode-select");

  // 사용자 선택값
  const [mode, setMode] = useState(null);                      // 'NORMAL' | 'RANKING'
  const [language, setLanguage] = useState(null);              // 'C' | 'Python' | 'Java'
  const [difficulty, setDifficulty] = useState(null);          // 'EASY' | 'NORMAL' | 'HARD' (일반 모드 전용)
  const [selectedCodeId, setSelectedCodeId] = useState(null);  // BATTLE_CODES의 id (일반 모드 전용)

  // 모드 선택 → 다음 화면
  const handleSelectMode = (selectedMode) => {
    setMode(selectedMode);
    if (selectedMode === "NORMAL") {
      setScreen("lobby");
    } else if (selectedMode === "RANKING") {
      setScreen("ranking-lobby");
    }
  };

  // 일반 모드 로비 → VS 인트로
  const handleLobbyStart = (lang, diff, codeId) => {
    setLanguage(lang);
    setDifficulty(diff);
    setSelectedCodeId(codeId);
    setScreen("vs-intro");
  };

  // 랭킹 로비 → VS 인트로
  const handleRankingStart = (selectedLanguage) => {
    setLanguage(selectedLanguage);
    setScreen("vs-intro");
  };

  // VS 인트로 + 카운트다운 완료 → 배틀 화면 (단계 3-B에서 "battle"로 변경 예정)
  const handleVsIntroComplete = () => {
    setScreen("placeholder");
  };

  // 모드 선택으로 돌아가기 (선택값 초기화)
  const handleBackToModeSelect = () => {
    setMode(null);
    setLanguage(null);
    setDifficulty(null);
    setSelectedCodeId(null);
    setScreen("mode-select");
  };

  // 화면 라우팅
  if (screen === "mode-select") {
    return <ModeSelectScreen onSelectMode={handleSelectMode} />;
  }

  if (screen === "lobby") {
    return (
      <LobbyScreen
        onBack={handleBackToModeSelect}
        onStart={handleLobbyStart}
      />
    );
  }

  if (screen === "ranking-lobby") {
    return (
      <RankingLobbyScreen
        onBack={handleBackToModeSelect}
        onStart={handleRankingStart}
      />
    );
  }

  if (screen === "vs-intro") {
    // 봇 이름: 일반 모드는 선택한 difficulty 기반, 랭킹 모드는 일단 EasyBot 고정 (단계 5에서 동적 변경)
    const botName = difficulty
      ? BOT_DIFFICULTIES[difficulty].botName
      : BOT_DIFFICULTIES.EASY.botName;
    return (
      <VsIntroScreen
        playerName={PLAYER_NAME}
        botName={botName}
        onComplete={handleVsIntroComplete}
      />
    );
  }

  // 'placeholder' 화면 — 배틀 화면(단계 3-B) 자리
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
        <div>difficulty: <span style={{ color: COLORS.accent }}>{difficulty ?? "(없음)"}</span></div>
        <div>code: <span style={{ color: COLORS.accent }}>{selectedCodeId ?? "(없음)"}</span></div>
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

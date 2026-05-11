// CodeDash Battle - 메인 페이지 (화면 상태 관리)
// 7개 화면을 'screen' state로 토글. URL은 /battle 하나만 유지.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

import { useState } from "react";
import ModeSelectScreen from "../components/battle/ModeSelectScreen";
import LobbyScreen from "../components/battle/LobbyScreen";
import RankingLobbyScreen from "../components/battle/RankingLobbyScreen";
import VsIntroScreen from "../components/battle/VsIntroScreen";
import BattleScreen from "../components/battle/BattleScreen";
import { COLORS } from "../components/battle/battleColors";
import { BOT_DIFFICULTIES } from "../components/battle/data/battleConstants";
import { BATTLE_CODES } from "../components/battle/data/battleCodes";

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

  // 배틀 결과 (단계 3-B 종료 후 placeholder/결과 화면에서 표시)
  const [battleResult, setBattleResult] = useState(null);      // 'WIN' | 'LOSE' | 'DRAW'
  const [finishedBy, setFinishedBy] = useState(null);          // 'you' | 'bot' | null (코드 완성으로 끝난 쪽)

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

  // VS 인트로 + 카운트다운 완료 → 배틀 화면
  const handleVsIntroComplete = () => {
    setScreen("battle");
  };

  // 배틀 종료 → placeholder (단계 4에서 결과 화면으로 교체 예정)
  const handleBattleComplete = (result, fBy) => {
    setBattleResult(result);
    setFinishedBy(fBy);
    setScreen("placeholder");
  };

  // 같은 코드/난이도로 재도전 (vs-intro부터 다시) — BattleScreen이 unmount/mount되며 게임 state 자동 초기화
  const handleRetry = () => {
    setBattleResult(null);
    setFinishedBy(null);
    setScreen("vs-intro");
  };

  // 모드 선택으로 돌아가기 (모든 state 초기화)
  const handleBackToModeSelect = () => {
    setMode(null);
    setLanguage(null);
    setDifficulty(null);
    setSelectedCodeId(null);
    setBattleResult(null);
    setFinishedBy(null);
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

  if (screen === "battle") {
    // 랭킹 모드는 difficulty/selectedCodeId 미정 → 일단 EASY + 첫 코드 (단계 5에서 동적 변경)
    const codeData =
      BATTLE_CODES.find((c) => c.id === selectedCodeId) || BATTLE_CODES[0];
    const safeDifficulty = difficulty || "EASY";
    return (
      <BattleScreen
        code={codeData.content}
        codeMeta={{ title: codeData.title, language: codeData.language }}
        playerName={PLAYER_NAME}
        botName={BOT_DIFFICULTIES[safeDifficulty].botName}
        difficulty={safeDifficulty}
        onComplete={handleBattleComplete}
      />
    );
  }

  // 'placeholder' 화면 — 배틀 종료 시 VERDICT 표시 (단계 4에서 정식 결과 화면으로 교체 예정)
  const verdictText =
    battleResult === "WIN"
      ? "🎉 VICTORY!"
      : battleResult === "LOSE"
      ? "😢 DEFEAT"
      : battleResult === "DRAW"
      ? "🤝 DRAW"
      : "🚧 준비 중";
  const verdictColor =
    battleResult === "WIN"
      ? "#4ade80"
      : battleResult === "LOSE"
      ? "#f87171"
      : COLORS.accent;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <h1
        className="text-5xl md:text-6xl font-extrabold mb-4"
        style={{ color: verdictColor }}
      >
        {verdictText}
      </h1>
      <p className="text-base mb-2" style={{ color: COLORS.textMuted }}>
        {battleResult
          ? "단계 4에서 상세 결과 화면(WPM/정확도/콤보 등)이 추가될 예정입니다."
          : "선택값이 정상 전달되었습니다:"}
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
        {finishedBy && (
          <div>finishedBy: <span style={{ color: COLORS.accent }}>{finishedBy}</span></div>
        )}
      </div>
      <div className="flex gap-3">
        {battleResult && (
          <button
            onClick={handleRetry}
            className="px-5 py-2.5 rounded-lg text-sm font-bold transition-all hover:brightness-110 hover:-translate-y-0.5"
            style={{
              background: COLORS.accent,
              color: COLORS.accentDark,
              border: "none",
            }}
          >
            ⚔️ 다시 도전
          </button>
        )}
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
    </div>
  );
};

export default BattlePage;

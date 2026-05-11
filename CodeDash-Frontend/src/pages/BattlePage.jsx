// CodeDash Battle - 메인 페이지 (화면 상태 관리)
// 6개 화면을 'screen' state로 토글. URL은 /battle 하나만 유지.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

import { useState } from "react";
import ModeSelectScreen from "../components/battle/ModeSelectScreen";
import LobbyScreen from "../components/battle/LobbyScreen";
import RankingLobbyScreen from "../components/battle/RankingLobbyScreen";
import VsIntroScreen from "../components/battle/VsIntroScreen";
import BattleScreen from "../components/battle/BattleScreen";
import ResultScreen from "../components/battle/ResultScreen";
import { BOT_DIFFICULTIES } from "../components/battle/data/battleConstants";
import { BATTLE_CODES } from "../components/battle/data/battleCodes";

// 플레이어 이름 — 추후 로그인 사용자 컨텍스트로 대체 예정 (JWT 인증)
const PLAYER_NAME = "CodeMaster";

const BattlePage = () => {
  // 현재 표시할 화면. 'ranking-result', 'rankings-view'는 단계 5에서.
  const [screen, setScreen] = useState("mode-select");

  // 사용자 선택값
  const [mode, setMode] = useState(null);                      // 'NORMAL' | 'RANKING'
  const [language, setLanguage] = useState(null);              // 'C' | 'Python' | 'Java'
  const [difficulty, setDifficulty] = useState(null);          // 'EASY' | 'NORMAL' | 'HARD' (일반 모드 전용)
  const [selectedCodeId, setSelectedCodeId] = useState(null);  // BATTLE_CODES의 id (일반 모드 전용)

  // 배틀 결과 + 통계 (단계 4 결과 화면에서 표시)
  const [battleResult, setBattleResult] = useState(null);      // 'WIN' | 'LOSE' | 'DRAW'
  const [finishedBy, setFinishedBy] = useState(null);          // 'you' | 'bot' | null (코드 완성으로 끝난 쪽)
  const [battleStats, setBattleStats] = useState(null);        // { elapsedSec, you: {...}, bot: {...} }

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

  // 배틀 종료 → 결과 화면 (단계 4)
  // stats: { elapsedSec, you: { hp, correctCount, totalKeys, maxCombo, debuffsUsed }, bot: {...} }
  const handleBattleComplete = (result, fBy, stats) => {
    setBattleResult(result);
    setFinishedBy(fBy);
    setBattleStats(stats);
    setScreen("result");
  };

  // 같은 코드/난이도로 재도전 (vs-intro부터 다시) — BattleScreen이 unmount/mount되며 게임 state 자동 초기화
  const handleRetry = () => {
    setBattleResult(null);
    setFinishedBy(null);
    setBattleStats(null);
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
    setBattleStats(null);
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

  if (screen === "result") {
    // 일반 모드 결과 화면. 랭킹 모드는 단계 5에서 별도 결과 화면 추가 예정.
    const safeDifficulty = difficulty || "EASY";
    return (
      <ResultScreen
        result={battleResult}
        finishedBy={finishedBy}
        stats={battleStats}
        playerName={PLAYER_NAME}
        botName={BOT_DIFFICULTIES[safeDifficulty].botName}
        onRetry={handleRetry}
        onBackToModeSelect={handleBackToModeSelect}
      />
    );
  }

  // fallback (논리상 도달 X — screen state는 위 6개 중 하나)
  return null;
};

export default BattlePage;

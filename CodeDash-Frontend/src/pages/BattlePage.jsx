// CodeDash Battle - 메인 페이지 (화면 상태 관리)
// 6개 화면을 'screen' state로 토글. URL은 /battle 하나만 유지.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/common/Header";
import ModeSelectScreen from "../components/battle/ModeSelectScreen";
import LobbyScreen from "../components/battle/LobbyScreen";
import RankingLobbyScreen from "../components/battle/RankingLobbyScreen";
import VsIntroScreen from "../components/battle/VsIntroScreen";
import BattleScreen from "../components/battle/BattleScreen";
import ResultScreen from "../components/battle/ResultScreen";
import RankingResultScreen from "../components/battle/RankingResultScreen";
import BotDownNotice from "../components/battle/BotDownNotice";
import { COLORS } from "../components/battle/battleColors";
import {
  BOT_DIFFICULTIES,
  INITIAL_HP,
  RANKING_BOT_KILL_HEAL,
} from "../components/battle/data/battleConstants";
import { BATTLE_CODES } from "../components/battle/data/battleCodes";
import {
  getRankingBotStats,
  pickNextRankingCode,
} from "../components/battle/battleHelpers";

// 플레이어 이름 — 추후 로그인 사용자 컨텍스트로 대체 예정 (JWT 인증)
const PLAYER_NAME = "CodeMaster";

// 사이트 헤더(메뉴 바)를 표시할 화면들 — 게임 진입 전 단계만
// 실제 게임/결과 화면은 헤더 숨김으로 풀스크린 몰입감 유지
const SCREENS_WITH_HEADER = ["mode-select", "lobby", "ranking-lobby"];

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

  // ===== 랭킹 모드 세션 (한 세션 = 사람 HP 0이 될 때까지 봇 연속 처치) =====
  // null = 랭킹 세션 비활성. 객체 = 진행 중.
  //   { botsKilled, currentBotIdx, peakCombo, peakWpm, totalKeystrokes, totalCorrect,
  //     sessionStart, usedCodeIds, currentCode, currentYouHp, battleKey }
  const [rankingSession, setRankingSession] = useState(null);

  // rank-bot-down 화면 표시용 알림 객체 — { id, botIdx } | null
  const [botDownNotice, setBotDownNotice] = useState(null);

  // PracticeListPage 미니게임 카드에서 모드 직접 선택해 진입한 경우
  // location.state.initialMode = "NORMAL" → lobby / "RANKING" → ranking-lobby 자동 전환
  // 헤더 미니게임 메뉴 / HomePage 카드 등 다른 진입 경로는 state 없음 → mode-select 그대로
  const location = useLocation();
  useEffect(() => {
    const initialMode = location.state?.initialMode;
    if (initialMode === "NORMAL") {
      setMode("NORMAL");
      setScreen("lobby");
    } else if (initialMode === "RANKING") {
      setMode("RANKING");
      setScreen("ranking-lobby");
    }
  }, [location.state]);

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

  // 랭킹 로비 → 첫 봇 + 첫 코드 결정 → VS 인트로
  const handleRankingStart = (selectedLanguage) => {
    setLanguage(selectedLanguage);
    const firstBotIdx = 1;
    const { code } = pickNextRankingCode(
      selectedLanguage,
      [],
      firstBotIdx,
      BATTLE_CODES,
    );
    setRankingSession({
      botsKilled: 0,
      currentBotIdx: firstBotIdx,
      peakCombo: 0,
      peakWpm: 0,
      totalKeystrokes: 0,
      totalCorrect: 0,
      sessionStart: Date.now(),
      usedCodeIds: [code.id],
      currentCode: code,
      currentYouHp: INITIAL_HP,
      currentYouCombo: 0,
      battleKey: 0,
    });
    setScreen("vs-intro");
  };

  // VS 인트로 + 카운트다운 완료 → 배틀 화면
  const handleVsIntroComplete = () => {
    setScreen("battle");
  };

  // 배틀 종료 → 모드별 분기
  // stats: { elapsedSec, you: { hp, correctCount, totalKeys, maxCombo, debuffsUsed }, bot: {...} }
  const handleBattleComplete = (result, fBy, stats) => {
    if (mode === "RANKING" && rankingSession) {
      // 누적 통계 갱신 (이번 봇과의 한 판 stats를 세션 누계에 합산)
      const youWpm =
        stats.elapsedSec >= 3
          ? Math.round((stats.you.correctCount / 5) / (stats.elapsedSec / 60))
          : 0;
      const updatedSession = {
        ...rankingSession,
        peakCombo: Math.max(rankingSession.peakCombo, stats.you.maxCombo),
        peakWpm: Math.max(rankingSession.peakWpm, youWpm),
        totalKeystrokes: rankingSession.totalKeystrokes + stats.you.totalKeys,
        totalCorrect: rankingSession.totalCorrect + stats.you.correctCount,
        currentYouHp: stats.you.hp,
      };

      if (stats.you.hp <= 0) {
        // 사람 사망 → 세션 종료 → ranking-result 화면 (단계 5-2 정식)
        setRankingSession(updatedSession);
        setScreen("ranking-result");
      } else {
        // 사람 생존 → 봇 처치로 간주 → 다음 봇 준비 + BotDown 알림
        const nextBotIdx = rankingSession.currentBotIdx + 1;
        // 봇 처치 보너스: HP +RANKING_BOT_KILL_HEAL (MAX 100 cap), 콤보 그대로 유지
        const nextYouHp = Math.min(
          INITIAL_HP,
          stats.you.hp + RANKING_BOT_KILL_HEAL,
        );
        const nextYouCombo = stats.you.combo;
        const { code, resetUsed } = pickNextRankingCode(
          language,
          rankingSession.usedCodeIds,
          nextBotIdx,
          BATTLE_CODES,
        );
        setRankingSession({
          ...updatedSession,
          botsKilled: rankingSession.botsKilled + 1,
          currentBotIdx: nextBotIdx,
          usedCodeIds: resetUsed
            ? [code.id]
            : [...rankingSession.usedCodeIds, code.id],
          currentCode: code,
          currentYouHp: nextYouHp,       // updatedSession.currentYouHp(=stats.you.hp) 덮어씀
          currentYouCombo: nextYouCombo,
          battleKey: rankingSession.battleKey + 1,
        });
        // "BOT N DOWN!" — 방금 쓰러진 봇 번호 (= 직전 currentBotIdx)
        setBotDownNotice({
          id: Date.now(),
          botIdx: rankingSession.currentBotIdx,
        });
        setScreen("rank-bot-down");
      }
      return;
    }

    // NORMAL 모드 (기존 로직 그대로)
    setBattleResult(result);
    setFinishedBy(fBy);
    setBattleStats(stats);
    setScreen("result");
  };

  // BotDownNotice 1.2초 끝나면 → 다음 봇 화면으로 전환 (BattleScreen은 battleKey++로 remount)
  const handleBotDownDone = () => {
    setBotDownNotice(null);
    setScreen("battle");
  };

  // 같은 코드/난이도로 재도전 (vs-intro부터 다시) — BattleScreen이 unmount/mount되며 게임 state 자동 초기화
  // RANKING 모드는 직전 세션의 currentYouHp=0이 남아있어 무한 사망 루프 → 세션 처음부터 다시 시작
  const handleRetry = () => {
    if (mode === "RANKING" && language) {
      handleRankingStart(language);
      return;
    }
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
    setRankingSession(null);
    setBotDownNotice(null);
    setScreen("mode-select");
  };

  // 화면 라우팅 — 현재 screen에 해당하는 컴포넌트 반환
  const renderContent = () => {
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
      // 봇 이름: NORMAL은 difficulty 기반, RANKING은 현재 봇 Lv.N
      const botName =
        mode === "RANKING" && rankingSession
          ? `Bot Lv.${rankingSession.currentBotIdx}`
          : difficulty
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
      // RANKING: 동적 봇 stats + 누적 사람 HP + remount용 key
      if (mode === "RANKING" && rankingSession) {
        const botStats = getRankingBotStats(rankingSession.currentBotIdx);
        const code = rankingSession.currentCode;
        return (
          <BattleScreen
            key={rankingSession.battleKey}
            code={code.content}
            codeMeta={{ title: code.title, language: code.language }}
            playerName={PLAYER_NAME}
            botName={botStats.botName}
            difficulty="EASY" // customBotStats가 우선이라 무시됨
            customBotStats={botStats}
            initialYouHp={rankingSession.currentYouHp}
            initialYouCombo={rankingSession.currentYouCombo}
            onComplete={handleBattleComplete}
            onExit={handleBackToModeSelect}
          />
        );
      }
      // NORMAL (기존 로직)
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
          onExit={handleBackToModeSelect}
        />
      );
    }

    if (screen === "rank-bot-down") {
      // 어두운 게임 배경 + BotDownNotice 1.2초 → onDone에서 setScreen("battle") 자동 전환
      return (
        <div
          className="min-h-screen"
          style={{ background: COLORS.gameBg }}
        >
          <BotDownNotice notice={botDownNotice} onDone={handleBotDownDone} />
        </div>
      );
    }

    if (screen === "ranking-result") {
      // 랭킹 모드 결과 화면 (단계 5-2) — 누적 통계 + 닉네임 등록 + localStorage 등수표
      return (
        <RankingResultScreen
          rankingSession={rankingSession}
          language={language}
          onRetry={handleRetry}
          onBackToModeSelect={handleBackToModeSelect}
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

    // fallback (논리상 도달 X — screen state는 위 8개 중 하나)
    return null;
  };

  // 화면별 헤더 표시 분기 — mode-select/lobby/ranking-lobby만 사이트 헤더 표시
  // 게임 진행/결과 화면은 풀스크린 몰입감 위해 헤더 숨김
  const showHeader = SCREENS_WITH_HEADER.includes(screen);

  return (
    <>
      {showHeader && <Header />}
      {renderContent()}
    </>
  );
};

export default BattlePage;

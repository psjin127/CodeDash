// CodeDash Battle - 배틀 화면 (메인 게임 로직)
// 원본: codedash_battle_demo_7.html (마크업 764~858, processInput 2255, botTick 2445, endBattle 2679 등)
// 단계 3-B(MVP): 타이핑 입력 / HP 시스템 / 봇 AI / 타이머 / 종료 판정
// 단계 3-C에서 추가 예정: 콤보, 25정타마다 +10 회복, 실시간 WPM, 데미지 텍스트 (-N/+N) 떠오름
// 단계 3-D에서 추가 예정: 디버프 4종 (안개/빙결/강타/실드) + 게이지바 + F1~F4 슬롯 UI

import { useEffect, useRef, useState } from "react";
import { COLORS } from "./battleColors";
import PlayerPanel from "./PlayerPanel";
import DebuffSlots from "./DebuffSlots";
import DebuffNotice from "./DebuffNotice";
import {
  BOT_DIFFICULTIES,
  INITIAL_HP,
  MISTAKE_DAMAGE,
  HEAL_INTERVAL,
  HEAL_AMOUNT,
  DEBUFF_GAUGE_MAX,
  DEBUFF_GAUGE_PER_COMBO,
  DEBUFFS,
} from "./data/battleConstants";
import { calculateCorrectDamage, chooseSmartDebuff } from "./battleHelpers";

// 오타 시 디버프 게이지 감소량 (원본 demo.html 2364줄: MAX/3)
const DEBUFF_GAUGE_MISTAKE_PENALTY = DEBUFF_GAUGE_MAX / 3;

// 봇 WPM → 1글자 입력 간격 (ms)
const wpmToInterval = (wpm) => 1000 / ((wpm * 5) / 60);

// 종료 후 부모(BattlePage)에게 알리기까지 지연 (원본 endBattle 2685줄: 마지막 효과 보여주기용)
const END_BATTLE_DELAY_MS = 800;

// MM:SS 포맷
const formatTimer = (sec) => {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
};

// 입력 1회 판정 (사람/봇 공통). 원본 processInput의 핵심 로직만 추출 (콤보/회복/디버프 제외)
//   - Enter("\n"): 정타면 cursor++ 후 다음 줄 들여쓰기 공백 자동 스킵
//   - Tab("  "): 현재 위치가 공백이면 공백 묶음 자동 스킵
//   - 일반 글자: 단순 비교
const judgeInput = (code, cursor, key) => {
  if (key === "\n") {
    if (code[cursor] === "\n") {
      let nc = cursor + 1;
      while (nc < code.length && code[nc] === " ") nc++;
      return { isCorrect: true, newCursor: nc };
    }
    return { isCorrect: false, newCursor: cursor };
  }
  if (key === "  ") {
    if (code[cursor] === " ") {
      let nc = cursor;
      while (nc < code.length && code[nc] === " ") nc++;
      return { isCorrect: true, newCursor: nc };
    }
    return { isCorrect: false, newCursor: cursor };
  }
  if (code[cursor] === key) {
    return { isCorrect: true, newCursor: cursor + 1 };
  }
  return { isCorrect: false, newCursor: cursor };
};

// HP 0 또는 코드 완성 시 결과 판정 후 종료 마킹
//   lastActorSide: 'you' | 'bot' — 방금 입력한 쪽 (코드 완성 시 finishedBy로 기록)
const applyEndIfNeeded = (state, lastActorSide) => {
  if (state.finished) return state;

  // 코드 완성 종료 (HP 비교로 승부 결정)
  if (state[lastActorSide].finishedCode) {
    const youHp = state.you.hp;
    const botHp = state.bot.hp;
    let result;
    if (youHp > botHp) result = "WIN";
    else if (botHp > youHp) result = "LOSE";
    else result = "DRAW";
    return { ...state, finished: true, finishedBy: lastActorSide, result };
  }

  // HP 0 종료
  const yHp = state.you.hp;
  const bHp = state.bot.hp;
  if (yHp <= 0 && bHp <= 0) return { ...state, finished: true, result: "DRAW" };
  if (yHp <= 0) return { ...state, finished: true, result: "LOSE" };
  if (bHp <= 0) return { ...state, finished: true, result: "WIN" };

  return state;
};

// player/bot 공통 초기 state
// initialHp: 기본 INITIAL_HP. 랭킹 모드에서 사람은 직전 봇 처치 후 잔여 HP를 이어받음.
// initialCombo: 기본 0. 랭킹 모드에서 사람은 직전 봇과의 콤보를 이어받음.
const createInitialPlayer = (initialHp = INITIAL_HP, initialCombo = 0) => ({
  hp: initialHp,
  cursor: 0,
  correctCount: 0,
  totalKeys: 0,
  combo: initialCombo,
  maxCombo: initialCombo,
  debuffGauge: 0,         // 0~100, 정타 시 +2.5 / 오타 시 -33
  activeDebuff: null,     // 'SHIELD' | null — 자기 자신에게 활성 중인 디버프 (현재 SHIELD만)
  debuffEndsAt: 0,        // SHIELD 종료 시점 (Date.now() 기준 ms)
  isFogged: false,        // FOG (안개) — 적이 나에게 적용
  isFrozen: false,        // FREEZE (빙결) — 적이 나에게 적용
  debuffsUsed: 0,         // 발동 횟수 통계
  startTime: Date.now(),
  finishedCode: false,
});

// 봇은 항상 INITIAL_HP 만피·콤보 0, 사람만 직전 잔여 HP·콤보 인계 (랭킹 모드)
const createInitialGame = (initialYouHp = INITIAL_HP, initialYouCombo = 0) => ({
  you: createInitialPlayer(initialYouHp, initialYouCombo),
  bot: createInitialPlayer(),
  finished: false,
  finishedBy: null, // 'you' | 'bot' | null (HP 0으로 끝났을 때 null)
  result: null,     // 'WIN' | 'LOSE' | 'DRAW' | null
  elapsedSec: 0,
});

// 종료 시 부모에게 넘길 통계 (단계 4 결과 화면에서 사용)
const buildStats = (game) => ({
  elapsedSec: game.elapsedSec,
  you: {
    hp: game.you.hp,
    correctCount: game.you.correctCount,
    totalKeys: game.you.totalKeys,
    combo: game.you.combo,           // 랭킹 모드: 다음 봇으로 콤보 이어가기
    maxCombo: game.you.maxCombo,
    debuffsUsed: game.you.debuffsUsed,
  },
  bot: {
    hp: game.bot.hp,
    correctCount: game.bot.correctCount,
    totalKeys: game.bot.totalKeys,
    combo: game.bot.combo,
    maxCombo: game.bot.maxCombo,
    debuffsUsed: game.bot.debuffsUsed,
  },
});

const BattleScreen = ({
  code,
  codeMeta, // { title, language }
  playerName,
  botName,
  difficulty, // 'EASY' | 'NORMAL' | 'HARD'
  onComplete,
  initialYouHp = INITIAL_HP, // 랭킹 모드에서 직전 봇 처치 후 잔여 HP 이어받기 (기본 100)
  initialYouCombo = 0, // 랭킹 모드에서 직전 봇과의 콤보 유지 (기본 0)
  customBotStats, // 랭킹 모드 전용 — 있으면 BOT_DIFFICULTIES[difficulty] 대신 사용 (Bot Lv.N 동적 stats)
}) => {
  const [game, setGame] = useState(() => createInitialGame(initialYouHp, initialYouCombo));

  // onComplete를 ref로 보관 — 부모가 useCallback 안 써도 useEffect 무한 실행 방지
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // ===== 디버프 발동 알림 popup state (단계 3-D-2) =====
  const [notice, setNotice] = useState(null); // { id, debuff } | null
  const noticeIdRef = useRef(0);

  // 디버프 자동 해제 타이머 모음 (unmount 시 일괄 cleanup)
  const debuffTimeoutsRef = useRef([]);

  // ===== 입력 처리 (사람/봇 공통 로직) =====
  // setGame 콜백 안에서 모든 계산을 처리해 stale state 문제 방지
  const applyInput = (side, key) => {
    setGame((prev) => {
      if (prev.finished) return prev;
      const player = prev[side];
      if (player.cursor >= code.length) return prev;
      // FREEZE 중인 측은 입력 차단 (3-D-3) — 사람/봇 공통, 사람은 키 이벤트 단계에서도 차단되지만 안전망
      if (player.isFrozen) return prev;

      const opponentSide = side === "you" ? "bot" : "you";
      const opponent = prev[opponentSide];
      const judgement = judgeInput(code, player.cursor, key);

      // 정타: combo++, 데미지 = calculateCorrectDamage(newCombo) / 25정타마다 +10 회복
      // 오타: combo = 0, 본인 hp -2
      const newCombo = judgement.isCorrect ? player.combo + 1 : 0;
      const newCorrectCount =
        player.correctCount + (judgement.isCorrect ? 1 : 0);
      // SHIELD 적용 (3-D-3): 데미지 받는 쪽이 SHIELD 활성이면 50% 감소
      const correctDamageRaw = judgement.isCorrect
        ? calculateCorrectDamage(newCombo).damage
        : 0;
      const damageDealt =
        opponent.activeDebuff === "SHIELD"
          ? correctDamageRaw * (1 - DEBUFFS.SHIELD.damageReduction)
          : correctDamageRaw;
      const mistakeDmgEffective =
        player.activeDebuff === "SHIELD"
          ? MISTAKE_DAMAGE * (1 - DEBUFFS.SHIELD.damageReduction)
          : MISTAKE_DAMAGE;
      const healed =
        judgement.isCorrect &&
        newCorrectCount > 0 &&
        newCorrectCount % HEAL_INTERVAL === 0;

      const newPlayer = {
        ...player,
        cursor: judgement.newCursor,
        correctCount: newCorrectCount,
        totalKeys: player.totalKeys + 1,
        combo: newCombo,
        maxCombo: Math.max(player.maxCombo, newCombo),
        debuffGauge: judgement.isCorrect
          ? Math.min(DEBUFF_GAUGE_MAX, player.debuffGauge + DEBUFF_GAUGE_PER_COMBO)
          : Math.max(0, player.debuffGauge - DEBUFF_GAUGE_MISTAKE_PENALTY),
        hp: judgement.isCorrect
          ? healed
            ? Math.min(INITIAL_HP, player.hp + HEAL_AMOUNT)
            : player.hp
          : Math.max(0, player.hp - mistakeDmgEffective),
        finishedCode: judgement.newCursor >= code.length,
      };
      const newOpponent = {
        ...opponent,
        hp: judgement.isCorrect
          ? Math.max(0, opponent.hp - damageDealt)
          : opponent.hp,
      };
      const next = {
        ...prev,
        [side]: newPlayer,
        [opponentSide]: newOpponent,
      };
      return applyEndIfNeeded(next, side);
    });
  };

  // ===== 디버프 발동 (caster가 발동, target에게 효과 적용) =====
  // 원본 demo.html applyDebuff 2392~2440줄
  // SHIELD는 caster 자신, 나머지는 opponent에게 적용
  const applyDebuff = (casterSide, debuffId) => {
    const debuff = DEBUFFS[debuffId];
    const targetSide =
      debuffId === "SHIELD"
        ? casterSide
        : casterSide === "you"
        ? "bot"
        : "you";

    // 화면 중앙 알림 표시 (id 변경으로 새 popup 트리거)
    setNotice({ id: ++noticeIdRef.current, debuff });

    // state 즉시 변경 (게이지 0, 사용 횟수++, 효과 적용)
    setGame((prev) => {
      if (prev.finished) return prev;
      const newCaster = {
        ...prev[casterSide],
        debuffGauge: 0,
        debuffsUsed: prev[casterSide].debuffsUsed + 1,
      };
      const next = { ...prev, [casterSide]: newCaster };

      if (debuffId === "STRIKE") {
        // 즉시 데미지 (DamageText는 PlayerPanel이 hp delta로 자동 표시)
        // SHIELD 적용 (3-D-3): target이 SHIELD 활성이면 50% 감소
        const target = prev[targetSide];
        const dmg =
          target.activeDebuff === "SHIELD"
            ? debuff.instantDamage * (1 - DEBUFFS.SHIELD.damageReduction)
            : debuff.instantDamage;
        next[targetSide] = {
          ...target,
          hp: Math.max(0, target.hp - dmg),
        };
        // STRIKE로 hp 0 가능 → 종료 판정 (caster 행동으로 기록)
        return applyEndIfNeeded(next, casterSide);
      }
      if (debuffId === "FOG") {
        next[targetSide] = { ...prev[targetSide], isFogged: true };
        return next;
      }
      if (debuffId === "FREEZE") {
        next[targetSide] = { ...prev[targetSide], isFrozen: true };
        return next;
      }
      if (debuffId === "SHIELD") {
        next[casterSide] = {
          ...newCaster,
          activeDebuff: "SHIELD",
          debuffEndsAt: Date.now() + debuff.duration,
        };
        return next;
      }
      return next;
    });

    // 자동 해제 타이머 (FOG/FREEZE/SHIELD — STRIKE는 즉발이라 X)
    if (debuff.duration > 0) {
      const tid = setTimeout(() => {
        setGame((prev) => {
          if (prev.finished) return prev;
          const next = { ...prev };
          if (debuffId === "FOG") {
            next[targetSide] = { ...prev[targetSide], isFogged: false };
          } else if (debuffId === "FREEZE") {
            next[targetSide] = { ...prev[targetSide], isFrozen: false };
          } else if (debuffId === "SHIELD") {
            next[casterSide] = {
              ...prev[casterSide],
              activeDebuff: null,
              debuffEndsAt: 0,
            };
          }
          return next;
        });
      }, debuff.duration);
      debuffTimeoutsRef.current.push(tid);
    }
  };

  // ===== 키보드 이벤트 등록 (window) =====
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 한글 IME 등 조합 입력 무시
      if (e.isComposing || e.key === "Process") return;
      // 기능키/방향키 등은 무시
      if (
        e.key.length !== 1 &&
        e.key !== "Enter" &&
        e.key !== "Tab" &&
        e.key !== "Backspace"
      ) {
        return;
      }
      e.preventDefault();
      // 백스페이스는 비활성 (원본 데모와 동일)
      if (e.key === "Backspace") return;
      const key = e.key === "Enter" ? "\n" : e.key === "Tab" ? "  " : e.key;
      applyInput("you", key);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // code가 바뀌면 (재시작) 새 closure로 재등록
  }, [code]);

  // ===== 타이머 (1초마다 elapsedSec 증가) =====
  useEffect(() => {
    if (game.finished) return;
    const id = setInterval(() => {
      setGame((p) => (p.finished ? p : { ...p, elapsedSec: p.elapsedSec + 1 }));
    }, 1000);
    return () => clearInterval(id);
  }, [game.finished]);

  // ===== 봇 AI (setTimeout 체인) =====
  useEffect(() => {
    if (game.finished) return;
    const diff = customBotStats || BOT_DIFFICULTIES[difficulty];
    const baseInterval = wpmToInterval((diff.wpmMin + diff.wpmMax) / 2);
    let timerId;

    const scheduleNext = () => {
      const jitter = (Math.random() * 2 - 1) * diff.intervalJitter;
      const next = Math.max(20, baseInterval + jitter);
      timerId = setTimeout(tick, next);
    };

    const tick = () => {
      // 봇 입력: 다음 expected를 확인하고 accuracy에 따라 일부러 틀리기
      setGame((prev) => {
        if (prev.finished) return prev;
        // FREEZE 중이면 입력 안 함 (다음 tick은 scheduleNext로 예약됨)
        if (prev.bot.isFrozen) return prev;
        const botCursor = prev.bot.cursor;
        const expected = code[botCursor];
        if (expected === undefined) return prev;

        const willMistake = Math.random() > diff.accuracy;
        const key = willMistake ? "x" : expected;
        const judgement = judgeInput(code, botCursor, key);

        // 사람 입력과 동일 로직 (콤보/회복/SHIELD)
        const newCombo = judgement.isCorrect ? prev.bot.combo + 1 : 0;
        const newCorrectCount =
          prev.bot.correctCount + (judgement.isCorrect ? 1 : 0);
        // SHIELD 적용 (3-D-3): 사람(opponent)이 SHIELD면 받는 데미지 50% 감소 / 봇이 SHIELD면 자기 오타 데미지 50% 감소
        const correctDamageRaw = judgement.isCorrect
          ? calculateCorrectDamage(newCombo).damage
          : 0;
        const damageDealt =
          prev.you.activeDebuff === "SHIELD"
            ? correctDamageRaw * (1 - DEBUFFS.SHIELD.damageReduction)
            : correctDamageRaw;
        const mistakeDmgEffective =
          prev.bot.activeDebuff === "SHIELD"
            ? MISTAKE_DAMAGE * (1 - DEBUFFS.SHIELD.damageReduction)
            : MISTAKE_DAMAGE;
        const healed =
          judgement.isCorrect &&
          newCorrectCount > 0 &&
          newCorrectCount % HEAL_INTERVAL === 0;

        const newBot = {
          ...prev.bot,
          cursor: judgement.newCursor,
          correctCount: newCorrectCount,
          totalKeys: prev.bot.totalKeys + 1,
          combo: newCombo,
          maxCombo: Math.max(prev.bot.maxCombo, newCombo),
          debuffGauge: judgement.isCorrect
            ? Math.min(DEBUFF_GAUGE_MAX, prev.bot.debuffGauge + DEBUFF_GAUGE_PER_COMBO)
            : Math.max(0, prev.bot.debuffGauge - DEBUFF_GAUGE_MISTAKE_PENALTY),
          hp: judgement.isCorrect
            ? healed
              ? Math.min(INITIAL_HP, prev.bot.hp + HEAL_AMOUNT)
              : prev.bot.hp
            : Math.max(0, prev.bot.hp - mistakeDmgEffective),
          finishedCode: judgement.newCursor >= code.length,
        };
        const newYou = {
          ...prev.you,
          hp: judgement.isCorrect
            ? Math.max(0, prev.you.hp - damageDealt)
            : prev.you.hp,
        };
        const next = { ...prev, you: newYou, bot: newBot };
        return applyEndIfNeeded(next, "bot");
      });
      scheduleNext();
    };

    timerId = setTimeout(tick, baseInterval);
    return () => clearTimeout(timerId);
  }, [game.finished, difficulty, customBotStats, code]);

  // ===== 디버프 자동 발동 (게이지 100% & 활성 디버프 없음) =====
  // 사람·봇 양쪽 동시 체크. applyDebuff → setGame → debuffGauge=0 → 조건 false → 무한 루프 X
  //   - 사람: 게이지 100% 차자마자 즉시 발동 (chooseSmartDebuff)
  //   - 봇 : debuffUseRate 확률 + debuffStrategy(random/smart) 분기. 거부 시 다음 totalKeys 변화에 재시도.
  useEffect(() => {
    if (game.finished) return;
    for (const side of ["you", "bot"]) {
      const p = game[side];
      if (p.debuffGauge < DEBUFF_GAUGE_MAX || p.activeDebuff) continue;
      const opp = side === "you" ? "bot" : "you";

      if (side === "bot") {
        const d = customBotStats || BOT_DIFFICULTIES[difficulty];
        if (Math.random() >= d.debuffUseRate) continue; // 확률 거부
        const id =
          d.debuffStrategy === "smart"
            ? chooseSmartDebuff(p.hp, game[opp].hp)
            : ["FOG", "FREEZE", "STRIKE", "SHIELD"][
                Math.floor(Math.random() * 4)
              ];
        applyDebuff("bot", id);
      } else {
        const id = chooseSmartDebuff(p.hp, game[opp].hp);
        applyDebuff("you", id);
      }
    }
    // applyDebuff는 함수 본체 정의라 의존성에서 제외 (eslint-disable 필요 시 추가)
    // totalKeys 의존성: 봇이 확률로 거부됐을 때 다음 입력 시 재시도하도록
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    game.you.debuffGauge,
    game.bot.debuffGauge,
    game.you.activeDebuff,
    game.bot.activeDebuff,
    game.you.totalKeys,
    game.bot.totalKeys,
    game.finished,
    difficulty,
    customBotStats,
  ]);

  // ===== unmount 시 디버프 자동 해제 타이머 일괄 정리 =====
  useEffect(() => {
    return () => {
      debuffTimeoutsRef.current.forEach(clearTimeout);
      debuffTimeoutsRef.current = [];
    };
  }, []);

  // ===== 종료 → 800ms 후 onComplete (단계 4: 통계 객체도 함께 전달) =====
  useEffect(() => {
    if (!game.finished) return;
    const id = setTimeout(() => {
      onCompleteRef.current(game.result, game.finishedBy, buildStats(game));
    }, END_BATTLE_DELAY_MS);
    return () => clearTimeout(id);
  }, [game.finished, game.result, game.finishedBy]);

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ background: COLORS.gameBg, color: COLORS.gameText }}
    >
      {/* 게임 전용 keyframes */}
      <style>{`
        @keyframes battleShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        @keyframes battleLivePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes battleDamageFloat {
          0%   { transform: translateY(0)    scale(0.7);  opacity: 0; }
          20%  { transform: translateY(-8px) scale(1.15); opacity: 1; }
          100% { transform: translateY(-32px) scale(1);   opacity: 0; }
        }
        @keyframes battleNoticePop {
          0%   { transform: translateX(-50%) scale(0);   opacity: 0; }
          20%  { transform: translateX(-50%) scale(1.1); opacity: 1; }
          80%  { transform: translateX(-50%) scale(1);   opacity: 1; }
          100% { transform: translateX(-50%) scale(0.9); opacity: 0; }
        }
      `}</style>

      {/* 상단 헤더: BATTLE LIVE / 타이머 / 메타 */}
      <div
        className="px-6 py-3 flex items-center justify-between"
        style={{
          background: "#050810",
          borderBottom: `1px solid ${COLORS.gameBorder}`,
        }}
      >
        <div
          className="flex items-center gap-2 text-[11px] tracking-[0.05em]"
          style={{ color: COLORS.gameTextMuted }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{
              background: "#ef4444",
              animation: "battleLivePulse 1.5s infinite",
            }}
          />
          <span>BATTLE LIVE</span>
        </div>
        <div
          className="font-semibold text-base"
          style={{ color: COLORS.accent }}
        >
          {formatTimer(game.elapsedSec)}
        </div>
        <div className="text-[11px]" style={{ color: COLORS.gameTextDim }}>
          {codeMeta?.title} · {codeMeta?.language}
        </div>
      </div>

      {/* 2분할 패널 */}
      <div
        className="grid grid-cols-2 gap-px"
        style={{ background: COLORS.gameBorder, minHeight: 600 }}
      >
        <PlayerPanel
          side="you"
          playerName={playerName}
          player={game.you}
          code={code}
          elapsedSec={game.elapsedSec}
        />
        <PlayerPanel
          side="bot"
          playerName={botName}
          player={game.bot}
          code={code}
          elapsedSec={game.elapsedSec}
        />
      </div>

      {/* 디버프 슬롯 (사람 게이지 100% 시 ready 강조) */}
      <DebuffSlots ready={game.you.debuffGauge >= DEBUFF_GAUGE_MAX} />

      {/* 디버프 발동 알림 popup (화면 중앙, 1초) */}
      <DebuffNotice notice={notice} />
    </div>
  );
};

export default BattleScreen;

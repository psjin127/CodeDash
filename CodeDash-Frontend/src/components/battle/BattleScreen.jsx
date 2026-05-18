// CodeDash Battle - 배틀 화면
// 기존 게임 로직은 유지하고, 화면 디자인만 메인/연습모드 톤으로 통일

import { useEffect, useRef, useState } from "react";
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
import {
  useEquippedTypingEffect,
  useEquippedSoundId,
} from "../../hooks/cosmetics";
import { soundManager } from "../../utils/soundManager";

const MAX_CONCURRENT_EFFECTS = 5;
const EFFECT_LIFETIME_MS = 800;

const DEBUFF_GAUGE_MISTAKE_PENALTY = DEBUFF_GAUGE_MAX / 3;
const END_BATTLE_DELAY_MS = 800;

const wpmToInterval = (wpm) => 1000 / ((wpm * 5) / 60);

const formatTimer = (sec) => {
  const minutes = String(Math.floor(sec / 60)).padStart(2, "0");
  const seconds = String(sec % 60).padStart(2, "0");

  return `${minutes}:${seconds}`;
};

const judgeInput = (code, cursor, key) => {
  if (key === "\n") {
    if (code[cursor] === "\n") {
      let nextCursor = cursor + 1;

      while (nextCursor < code.length && code[nextCursor] === " ") {
        nextCursor += 1;
      }

      return {
        isCorrect: true,
        newCursor: nextCursor,
      };
    }

    return {
      isCorrect: false,
      newCursor: cursor,
    };
  }

  if (key === " ") {
    if (code[cursor] === " ") {
      let nextCursor = cursor;

      while (nextCursor < code.length && code[nextCursor] === " ") {
        nextCursor += 1;
      }

      return {
        isCorrect: true,
        newCursor: nextCursor,
      };
    }

    return {
      isCorrect: false,
      newCursor: cursor,
    };
  }

  if (code[cursor] === key) {
    return {
      isCorrect: true,
      newCursor: cursor + 1,
    };
  }

  return {
    isCorrect: false,
    newCursor: cursor,
  };
};

const applyEndIfNeeded = (state, lastActorSide) => {
  if (state.finished) return state;

  if (state[lastActorSide].finishedCode) {
    const youHp = state.you.hp;
    const botHp = state.bot.hp;

    let result = "DRAW";

    if (youHp > botHp) {
      result = "WIN";
    } else if (botHp > youHp) {
      result = "LOSE";
    }

    return {
      ...state,
      finished: true,
      finishedBy: lastActorSide,
      result,
    };
  }

  const youHp = state.you.hp;
  const botHp = state.bot.hp;

  if (youHp <= 0 && botHp <= 0) {
    return {
      ...state,
      finished: true,
      result: "DRAW",
    };
  }

  if (youHp <= 0) {
    return {
      ...state,
      finished: true,
      result: "LOSE",
    };
  }

  if (botHp <= 0) {
    return {
      ...state,
      finished: true,
      result: "WIN",
    };
  }

  return state;
};

const createInitialPlayer = (initialHp = INITIAL_HP, initialCombo = 0) => ({
  hp: initialHp,
  cursor: 0,
  correctCount: 0,
  totalKeys: 0,
  combo: initialCombo,
  maxCombo: initialCombo,
  debuffGauge: 0,
  activeDebuff: null,
  debuffEndsAt: 0,
  isFogged: false,
  isFrozen: false,
  debuffsUsed: 0,
  startTime: Date.now(),
  finishedCode: false,
});

const createInitialGame = (initialYouHp = INITIAL_HP, initialYouCombo = 0) => ({
  you: createInitialPlayer(initialYouHp, initialYouCombo),
  bot: createInitialPlayer(),
  finished: false,
  finishedBy: null,
  result: null,
  elapsedSec: 0,
});

const buildStats = (game) => ({
  elapsedSec: game.elapsedSec,
  you: {
    hp: game.you.hp,
    correctCount: game.you.correctCount,
    totalKeys: game.you.totalKeys,
    combo: game.you.combo,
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
  codeMeta,
  playerName,
  botName,
  difficulty,
  onComplete,
  initialYouHp = INITIAL_HP,
  initialYouCombo = 0,
  customBotStats,
  onExit,
}) => {
  const [game, setGame] = useState(() =>
    createInitialGame(initialYouHp, initialYouCombo)
  );

  const [notice, setNotice] = useState(null);

  const onCompleteRef = useRef(onComplete);
  const noticeIdRef = useRef(0);
  const debuffTimeoutsRef = useRef([]);

  onCompleteRef.current = onComplete;

  // ── 꾸미기: 장착 타이핑 효과 + 사운드 (YOU 정답 시에만) ──────────
  // 게임 로직(setGame 리듀서)은 절대 건드리지 않고, game.you.correctCount
  // 증가(= YOU 정답 1타)를 관찰해 부수효과를 발생시킨다. 리듀서 내부에서
  // 발생시키면 StrictMode 2회 호출로 사운드/효과가 중복될 수 있어 분리.
  const TypingEffect = useEquippedTypingEffect();
  const soundPackId = useEquippedSoundId();

  const [effects, setEffects] = useState([]);
  const effectIdRef = useRef(0);
  const prevYouCorrectRef = useRef(game.you.correctCount);
  const effectTimeoutsRef = useRef([]);

  // 효과를 로컬 플레이어(YOU) 커서 위치에 띄우기 위한 좌표 기준.
  // youColRef: YOU 컬럼(여기 안에서만 커서 마커를 조회 → BOT 패널과 격리).
  // overlayRef: 효과 오버레이 컨테이너(이 기준으로 px 상대좌표 계산).
  const youColRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    const prevCorrect = prevYouCorrectRef.current;
    prevYouCorrectRef.current = game.you.correctCount;

    // 정답으로 correctCount 가 증가한 경우에만 (리셋/초기 마운트 제외)
    if (game.you.correctCount <= prevCorrect) return;

    if (soundPackId) {
      soundManager.play(soundPackId);
    }

    if (TypingEffect) {
      const id = ++effectIdRef.current;

      // 발동 시점(정타 1타)의 YOU 커서 글자 좌표를 오버레이 기준 px 로 계산.
      // 이 useEffect 는 커밋 후 실행되므로 DOM 커서는 이미 새 위치다.
      // getBoundingClientRect 는 키 입력마다 1회만(매 프레임/렌더 금지).
      const col = youColRef.current;
      const overlay = overlayRef.current;
      let x = 0;
      let y = 0;

      if (col && overlay) {
        const orc = overlay.getBoundingClientRect();
        let caretEl = col.querySelector('[data-caret="true"]');

        if (!caretEl) {
          // 코드 끝(커서 == length)이라 커서 마커가 없으면 마지막 글자로 폴백.
          const chars = col.querySelectorAll("[data-index]");
          caretEl = chars[chars.length - 1] || null;
        }

        if (caretEl) {
          const cr = caretEl.getBoundingClientRect();
          x = cr.left - orc.left + cr.width / 2;
          y = cr.top - orc.top + cr.height / 2;
        } else {
          x = orc.width / 2;
          y = orc.height / 2;
        }
      }

      // 방금 친(정타) 글자. correctCount 증가 시점이라 커서는 이미 다음 칸 →
      // 직전 글자는 cursor-1. Glitch 처럼 "친 글자 자체"를 그리는 효과가 쓴다.
      const char = code[game.you.cursor - 1];

      setEffects((prev) => {
        const trimmed =
          prev.length >= MAX_CONCURRENT_EFFECTS
            ? prev.slice(-(MAX_CONCURRENT_EFFECTS - 1))
            : prev;

        return [...trimmed, { id, x, y, char }];
      });

      const timer = setTimeout(() => {
        setEffects((prev) => prev.filter((e) => e.id !== id));
      }, EFFECT_LIFETIME_MS);

      effectTimeoutsRef.current.push(timer);
    }
  }, [game.you.correctCount, game.you.cursor, code, TypingEffect, soundPackId]);

  useEffect(() => {
    const timeouts = effectTimeoutsRef.current;
    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const applyInput = (side, key) => {
    setGame((prev) => {
      if (prev.finished) return prev;

      const player = prev[side];

      if (player.cursor >= code.length) return prev;
      if (player.isFrozen) return prev;

      const opponentSide = side === "you" ? "bot" : "you";
      const opponent = prev[opponentSide];

      const judgement = judgeInput(code, player.cursor, key);

      const newCombo = judgement.isCorrect ? player.combo + 1 : 0;
      const newCorrectCount =
        player.correctCount + (judgement.isCorrect ? 1 : 0);

      const correctDamageRaw = judgement.isCorrect
        ? calculateCorrectDamage(newCombo).damage
        : 0;

      const damageDealt =
        opponent.activeDebuff === "SHIELD"
          ? correctDamageRaw * (1 - DEBUFFS.SHIELD.damageReduction)
          : correctDamageRaw;

      const mistakeDamageEffective =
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
          ? Math.min(
              DEBUFF_GAUGE_MAX,
              player.debuffGauge + DEBUFF_GAUGE_PER_COMBO
            )
          : Math.max(0, player.debuffGauge - DEBUFF_GAUGE_MISTAKE_PENALTY),
        hp: judgement.isCorrect
          ? healed
            ? Math.min(INITIAL_HP, player.hp + HEAL_AMOUNT)
            : player.hp
          : Math.max(0, player.hp - mistakeDamageEffective),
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

  const applyDebuff = (casterSide, debuffId) => {
    const debuff = DEBUFFS[debuffId];

    const targetSide =
      debuffId === "SHIELD"
        ? casterSide
        : casterSide === "you"
          ? "bot"
          : "you";

    setNotice({
      id: ++noticeIdRef.current,
      debuff,
    });

    setGame((prev) => {
      if (prev.finished) return prev;

      const newCaster = {
        ...prev[casterSide],
        debuffGauge: 0,
        debuffsUsed: prev[casterSide].debuffsUsed + 1,
      };

      const next = {
        ...prev,
        [casterSide]: newCaster,
      };

      if (debuffId === "STRIKE") {
        const target = prev[targetSide];

        const damage =
          target.activeDebuff === "SHIELD"
            ? debuff.instantDamage * (1 - DEBUFFS.SHIELD.damageReduction)
            : debuff.instantDamage;

        next[targetSide] = {
          ...target,
          hp: Math.max(0, target.hp - damage),
        };

        return applyEndIfNeeded(next, casterSide);
      }

      if (debuffId === "FOG") {
        next[targetSide] = {
          ...prev[targetSide],
          isFogged: true,
        };

        return next;
      }

      if (debuffId === "FREEZE") {
        next[targetSide] = {
          ...prev[targetSide],
          isFrozen: true,
        };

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

    if (debuff.duration > 0) {
      const timerId = setTimeout(() => {
        setGame((prev) => {
          if (prev.finished) return prev;

          const next = {
            ...prev,
          };

          if (debuffId === "FOG") {
            next[targetSide] = {
              ...prev[targetSide],
              isFogged: false,
            };
          }

          if (debuffId === "FREEZE") {
            next[targetSide] = {
              ...prev[targetSide],
              isFrozen: false,
            };
          }

          if (debuffId === "SHIELD") {
            next[casterSide] = {
              ...prev[casterSide],
              activeDebuff: null,
              debuffEndsAt: 0,
            };
          }

          return next;
        });
      }, debuff.duration);

      debuffTimeoutsRef.current.push(timerId);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.isComposing || event.key === "Process") return;

      if (
        event.key.length !== 1 &&
        event.key !== "Enter" &&
        event.key !== "Tab" &&
        event.key !== "Backspace"
      ) {
        return;
      }

      event.preventDefault();

      if (event.key === "Backspace") return;

      const key =
        event.key === "Enter" ? "\n" : event.key === "Tab" ? " " : event.key;

      applyInput("you", key);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [code]);

  useEffect(() => {
    if (game.finished) return;

    const timerId = setInterval(() => {
      setGame((prev) =>
        prev.finished
          ? prev
          : {
              ...prev,
              elapsedSec: prev.elapsedSec + 1,
            }
      );
    }, 1000);

    return () => clearInterval(timerId);
  }, [game.finished]);

  useEffect(() => {
    if (game.finished) return;

    const diff = customBotStats || BOT_DIFFICULTIES[difficulty];
    const baseInterval = wpmToInterval((diff.wpmMin + diff.wpmMax) / 2);

    let timerId;

    const scheduleNext = () => {
      const jitter = (Math.random() * 2 - 1) * diff.intervalJitter;
      const nextInterval = Math.max(20, baseInterval + jitter);

      timerId = setTimeout(tick, nextInterval);
    };

    const tick = () => {
      setGame((prev) => {
        if (prev.finished) return prev;
        if (prev.bot.isFrozen) return prev;

        const botCursor = prev.bot.cursor;
        const expected = code[botCursor];

        if (expected === undefined) return prev;

        const willMistake = Math.random() > diff.accuracy;
        const key = willMistake ? "x" : expected;

        const judgement = judgeInput(code, botCursor, key);

        const newCombo = judgement.isCorrect ? prev.bot.combo + 1 : 0;
        const newCorrectCount =
          prev.bot.correctCount + (judgement.isCorrect ? 1 : 0);

        const correctDamageRaw = judgement.isCorrect
          ? calculateCorrectDamage(newCombo).damage
          : 0;

        const damageDealt =
          prev.you.activeDebuff === "SHIELD"
            ? correctDamageRaw * (1 - DEBUFFS.SHIELD.damageReduction)
            : correctDamageRaw;

        const mistakeDamageEffective =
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
            ? Math.min(
                DEBUFF_GAUGE_MAX,
                prev.bot.debuffGauge + DEBUFF_GAUGE_PER_COMBO
              )
            : Math.max(0, prev.bot.debuffGauge - DEBUFF_GAUGE_MISTAKE_PENALTY),
          hp: judgement.isCorrect
            ? healed
              ? Math.min(INITIAL_HP, prev.bot.hp + HEAL_AMOUNT)
              : prev.bot.hp
            : Math.max(0, prev.bot.hp - mistakeDamageEffective),
          finishedCode: judgement.newCursor >= code.length,
        };

        const newYou = {
          ...prev.you,
          hp: judgement.isCorrect
            ? Math.max(0, prev.you.hp - damageDealt)
            : prev.you.hp,
        };

        const next = {
          ...prev,
          you: newYou,
          bot: newBot,
        };

        return applyEndIfNeeded(next, "bot");
      });

      scheduleNext();
    };

    timerId = setTimeout(tick, baseInterval);

    return () => clearTimeout(timerId);
  }, [game.finished, difficulty, customBotStats, code]);

  useEffect(() => {
    if (game.finished) return;

    for (const side of ["you", "bot"]) {
      const player = game[side];

      if (player.debuffGauge < DEBUFF_GAUGE_MAX || player.activeDebuff) {
        continue;
      }

      const opponentSide = side === "you" ? "bot" : "you";

      if (side === "bot") {
        const diff = customBotStats || BOT_DIFFICULTIES[difficulty];

        if (Math.random() >= diff.debuffUseRate) continue;

        const debuffId =
          diff.debuffStrategy === "smart"
            ? chooseSmartDebuff(player.hp, game[opponentSide].hp)
            : ["FOG", "FREEZE", "STRIKE", "SHIELD"][
                Math.floor(Math.random() * 4)
              ];

        applyDebuff("bot", debuffId);
      } else {
        const debuffId = chooseSmartDebuff(player.hp, game[opponentSide].hp);

        applyDebuff("you", debuffId);
      }
    }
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

  useEffect(() => {
    return () => {
      debuffTimeoutsRef.current.forEach(clearTimeout);
      debuffTimeoutsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!game.finished) return;

    const timerId = setTimeout(() => {
      onCompleteRef.current(game.result, game.finishedBy, buildStats(game));
    }, END_BATTLE_DELAY_MS);

    return () => clearTimeout(timerId);
  }, [game.finished, game.result, game.finishedBy]);

  return (
    <>
      <button
        onClick={onExit}
        className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600"
      >
        나가기
      </button>

    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <style>
        {`
          @keyframes battleDamageFloat {
            0% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
            100% {
              opacity: 0;
              transform: translateY(-34px) scale(1.12);
            }
          }

          @keyframes battleShake {
            0%, 100% {
              transform: translateX(0);
            }
            25% {
              transform: translateX(-4px);
            }
            75% {
              transform: translateX(4px);
            }
          }

          .codedash-battle-scroll::-webkit-scrollbar {
            width: 8px;
          }

          .codedash-battle-scroll::-webkit-scrollbar-track {
            background: #1f2937;
          }

          .codedash-battle-scroll::-webkit-scrollbar-thumb {
            background: #3b82f6;
            border-radius: 999px;
          }
        `}
      </style>

      <div className="mx-auto max-w-7xl">
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-blue-600">
                Battle Live
              </p>

              <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                CodeDash Mini Game
              </h1>

              <p className="mt-2 text-sm font-semibold text-slate-500">
                {codeMeta?.title || "Battle Code"} · {codeMeta?.language || "Code"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-blue-600 px-5 py-4 text-center text-white shadow-sm">
                <p className="text-xs font-black uppercase tracking-widest text-blue-100">
                  Time
                </p>
                <p className="mt-1 text-3xl font-black">
                  {formatTimer(game.elapsedSec)}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-100 px-5 py-4 text-center">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Mode
                </p>
                <p className="mt-2 text-lg font-black text-slate-900">
                  {difficulty}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-100 px-5 py-4 text-center">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Code
                </p>
                <p className="mt-2 text-lg font-black text-slate-900">
                  {code.length}자
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <div className="relative" ref={youColRef}>
            <PlayerPanel
              side="you"
              playerName={playerName}
              player={game.you}
              code={code}
              elapsedSec={game.elapsedSec}
            />

            {TypingEffect && (
              <div
                ref={overlayRef}
                className="pointer-events-none absolute inset-0 z-50"
              >
                {effects.map((e) => (
                  <div
                    key={e.id}
                    className="absolute"
                    style={{
                      left: e.x,
                      top: e.y,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {/* TypingEffect 는 훅 반환값이라 static-components 규칙 비대상 */}
                    <TypingEffect
                      triggerId={e.id}
                      position={{ x: 0, y: 0 }}
                      char={e.char}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <PlayerPanel
            side="bot"
            playerName={botName}
            player={game.bot}
            code={code}
            elapsedSec={game.elapsedSec}
          />
        </div>

        <div className="mt-6">
          <DebuffSlots ready={game.you.debuffGauge >= DEBUFF_GAUGE_MAX} />
        </div>

        <DebuffNotice notice={notice} />
      </div>
    </main>
    </>
  );
};

export default BattleScreen;
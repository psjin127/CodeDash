// CodeDash Battle - 플레이어/봇 패널
// 연습모드 디자인과 유사한 흰색 카드 + 큰 코드 패널 구조

import { useEffect, useRef, useState } from "react";
import CodeArea from "./CodeArea";
import ShieldBadge from "./ShieldBadge";
import { getComboInfo, calculateWpm } from "./battleHelpers";
import {
  useEquippedTheme,
  useEquippedProfileIcon,
} from "../../hooks/cosmetics";

const FLASH_CORRECT_MS = 150;
const FLASH_WRONG_MS = 300;
const DAMAGE_TEXT_MS = 900;

const COMBO_COLORS = {
  0: "text-slate-900",
  1: "text-amber-500",
  2: "text-orange-500",
  3: "text-red-500",
  4: "text-pink-500",
};

const getHpColorClass = (hp) => {
  const ratio = Math.max(0, hp) / 100;

  if (ratio < 0.25) return "bg-red-500";
  if (ratio < 0.5) return "bg-amber-400";
  return "bg-emerald-500";
};

const FloatingDamage = ({ amount }) => {
  const isHeal = amount > 0;

  return (
    <span
      className={[
        "pointer-events-none absolute right-2 top-0 z-20 text-lg font-black",
        isHeal ? "text-emerald-500" : "text-red-500",
      ].join(" ")}
      style={{
        animation: "battleDamageFloat 0.9s ease-out forwards",
      }}
    >
      {isHeal ? `+${Math.ceil(amount)}` : `${Math.floor(amount)}`}
    </span>
  );
};

const PlayerPanel = ({ side, playerName, player, code, elapsedSec }) => {
  const isYou = side === "you";

  // 꾸미기: YOU 측에만 장착 테마/프로필 아이콘 적용. BOT은 항상 기본 모습.
  const Theme = useEquippedTheme();
  const ProfileIcon = useEquippedProfileIcon();

  const [flashType, setFlashType] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [damages, setDamages] = useState([]);

  const prevRef = useRef({
    cursor: player.cursor,
    totalKeys: player.totalKeys,
  });

  const prevHpRef = useRef(player.hp);
  const damageIdRef = useRef(0);

  useEffect(() => {
    const prevHp = prevHpRef.current;
    prevHpRef.current = player.hp;

    const delta = player.hp - prevHp;

    if (delta === 0) return;

    const id = ++damageIdRef.current;

    setDamages((prev) => [...prev, { id, amount: delta }]);

    const timer = setTimeout(() => {
      setDamages((prev) => prev.filter((item) => item.id !== id));
    }, DAMAGE_TEXT_MS);

    return () => clearTimeout(timer);
  }, [player.hp]);

  useEffect(() => {
    const prev = prevRef.current;

    const cursorAdvanced = player.cursor > prev.cursor;
    const totalIncreased = player.totalKeys > prev.totalKeys;

    prevRef.current = {
      cursor: player.cursor,
      totalKeys: player.totalKeys,
    };

    if (cursorAdvanced) {
      setFlashType("correct");

      const timer = setTimeout(() => {
        setFlashType(null);
      }, FLASH_CORRECT_MS);

      return () => clearTimeout(timer);
    }

    if (totalIncreased) {
      setFlashType("wrong");
      setShakeKey((key) => key + 1);

      const timer = setTimeout(() => {
        setFlashType(null);
      }, FLASH_WRONG_MS);

      return () => clearTimeout(timer);
    }
  }, [player.cursor, player.totalKeys]);

  const comboInfo = getComboInfo(player.combo);
  const comboColor = COMBO_COLORS[comboInfo.level] || "text-slate-900";
  const hpPercent = Math.max(0, Math.min(100, player.hp));

  const panelFlashClass =
    flashType === "correct"
      ? "ring-2 ring-emerald-200"
      : flashType === "wrong"
        ? "ring-2 ring-red-200"
        : "ring-1 ring-slate-200";

  return (
    <section
      key={shakeKey}
      className={[
        "relative rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all",
        panelFlashClass,
        flashType === "wrong" ? "animate-[battleShake_0.28s_ease-in-out]" : "",
      ].join(" ")}
    >
      {player.activeDebuff === "SHIELD" && (
        <div className="absolute right-5 top-5 z-20">
          <ShieldBadge debuffEndsAt={player.debuffEndsAt} />
        </div>
      )}

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl shadow-sm">
            {isYou && ProfileIcon ? (
              // registry 동적 디스패치(꾸미기) — 모듈 상단 정의 안정 컴포넌트
              // eslint-disable-next-line react-hooks/static-components
              <ProfileIcon size={56} />
            ) : (
              <div
                className={[
                  "flex h-full w-full items-center justify-center text-lg font-black text-white",
                  isYou ? "bg-blue-600" : "bg-red-500",
                ].join(" ")}
              >
                {isYou ? "YOU" : "BOT"}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">
              {isYou ? "Player" : "Opponent"}
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">
              {playerName}
            </h2>
          </div>
        </div>

        <div className="relative min-w-[180px] rounded-2xl bg-slate-50 px-4 py-3">
          {damages.map((damage) => (
            <FloatingDamage key={damage.id} amount={damage.amount} />
          ))}

          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400">
              HP
            </span>
            <span className="text-sm font-black text-slate-900">
              {Math.ceil(Math.max(0, player.hp))}/100
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-300 ${getHpColorClass(player.hp)}`}
              style={{
                width: `${hpPercent}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400">
            Debuff Gauge
          </span>
          <span
            className={[
              "text-sm font-black",
              player.debuffGauge >= 100 ? "text-purple-600" : "text-slate-500",
            ].join(" ")}
          >
            {player.debuffGauge >= 100 ? "READY!" : `${Math.round(player.debuffGauge)}%`}
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
          <div
            className={[
              "h-full rounded-full transition-all duration-300",
              player.debuffGauge >= 100 ? "bg-purple-500" : "bg-blue-500",
            ].join(" ")}
            style={{
              width: `${Math.min(100, player.debuffGauge)}%`,
            }}
          />
        </div>
      </div>

      {(() => {
        const codeAreaElement = (
          <CodeArea
            code={code}
            cursor={player.cursor}
            isFogged={player.isFogged}
            isFrozen={player.isFrozen}
            title={isYou ? "PlayerTyping.tsx" : "BotTyping.tsx"}
            compact={!isYou}
            transparent={Boolean(Theme && isYou)}
          />
        );

        // YOU + 테마 장착 시에만 테마 배경으로 감싼다. (BOT/미장착은 기본)
        return Theme && isYou ? (
          <div className="relative min-h-[280px] overflow-hidden rounded-md">
            <div className="absolute inset-0">
              {/* registry 동적 디스패치(꾸미기) — 모듈 상단 정의 안정 컴포넌트 */}
              {/* eslint-disable-next-line react-hooks/static-components */}
              <Theme>
                <div className="h-full w-full" />
              </Theme>
            </div>
            <div className="relative z-10">{codeAreaElement}</div>
          </div>
        ) : (
          codeAreaElement
        );
      })()}

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            Combo
          </p>

          <div className="mt-2 flex items-end gap-2">
            <span className={`text-3xl font-black ${comboColor}`}>
              ×{player.combo}
            </span>

            {comboInfo.label && (
              <span className="mb-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-black text-blue-600">
                {comboInfo.label}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            WPM
          </p>

          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-black text-slate-900">
              {calculateWpm(player.correctCount, elapsedSec)}
            </span>
            <span className="mb-1 text-xs font-bold text-slate-400">
              WPM
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlayerPanel;
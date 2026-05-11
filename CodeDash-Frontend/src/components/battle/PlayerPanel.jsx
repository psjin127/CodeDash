// CodeDash Battle - 플레이어/봇 패널 (재사용 컴포넌트)
// 원본: codedash_battle_demo_7.html (.panel 355~470줄 CSS, 776~835줄 마크업)
// 단계 3-B(MVP): 아바타 + 이름 + HP바 + 코드 영역 + COMBO/WPM(자리만)
// 자체적으로 정타/오타 시각 효과(플래시/흔들림) 트리거 (prevCursor/prevTotalKeys 비교)

import { useEffect, useRef, useState } from "react";
import { COLORS } from "./battleColors";
import CodeArea from "./CodeArea";
import DamageText from "./DamageText";
import ShieldBadge from "./ShieldBadge";
import { getComboInfo, calculateWpm } from "./battleHelpers";

const FLASH_CORRECT_MS = 150;
const FLASH_WRONG_MS = 300;
// 데미지/회복 텍스트 떠있는 시간 (BattleScreen keyframes battleDamageFloat과 동일 — 0.9s)
const DAMAGE_TEXT_MS = 900;

// 콤보 level별 ×N 텍스트 색상 (원본 .stat-value.combo-N CSS, demo.html 477~480줄)
//   0: 기본(평소 텍스트색), 1: GOOD/노랑, 2: GREAT/주황, 3: AMAZING/빨강, 4: PERFECT/핑크
const COMBO_COLORS = {
  0: COLORS.text,
  1: "#fbbf24",
  2: "#fb923c",
  3: "#f87171",
  4: "#ec4899",
};

const PlayerPanel = ({ side, playerName, player, code, elapsedSec }) => {
  const isYou = side === "you";
  const [flashType, setFlashType] = useState(null); // 'correct' | 'wrong' | null
  const [shakeKey, setShakeKey] = useState(0);
  const prevRef = useRef({ cursor: player.cursor, totalKeys: player.totalKeys });

  // 떠오를 데미지/회복 텍스트 목록 ({id, amount})
  const [damages, setDamages] = useState([]);
  const damageIdRef = useRef(0);
  const prevHpRef = useRef(player.hp);

  // HP 변화 감지 → 떠오름 텍스트 자동 표시 (음수=피해/빨강, 양수=회복/초록)
  // 통합 규칙: 본인 hp 감소(오타든 상대 정타 받음이든) = -N 빨강, 증가(회복) = +N 초록
  useEffect(() => {
    const prevHp = prevHpRef.current;
    prevHpRef.current = player.hp;
    const delta = player.hp - prevHp;
    if (delta === 0) return;
    const id = ++damageIdRef.current;
    setDamages((prev) => [...prev, { id, amount: delta }]);
    const t = setTimeout(() => {
      setDamages((prev) => prev.filter((d) => d.id !== id));
    }, DAMAGE_TEXT_MS);
    return () => clearTimeout(t);
  }, [player.hp]);

  // 정타/오타 감지 → 시각 효과 트리거
  useEffect(() => {
    const prev = prevRef.current;
    const cursorAdvanced = player.cursor > prev.cursor;
    const totalIncreased = player.totalKeys > prev.totalKeys;
    prevRef.current = { cursor: player.cursor, totalKeys: player.totalKeys };

    if (cursorAdvanced) {
      // 정타
      setFlashType("correct");
      const t = setTimeout(() => setFlashType(null), FLASH_CORRECT_MS);
      return () => clearTimeout(t);
    }
    if (totalIncreased) {
      // 오타 (cursor 안 늘고 totalKeys만 늘었음)
      setFlashType("wrong");
      setShakeKey((k) => k + 1);
      const t = setTimeout(() => setFlashType(null), FLASH_WRONG_MS);
      return () => clearTimeout(t);
    }
  }, [player.cursor, player.totalKeys]);

  // HP 바 색상 (>50% 초록, 25~50% 노랑, <25% 빨강)
  const hpRatio = Math.max(0, player.hp) / 100;
  const hpColor =
    hpRatio < 0.25 ? "#ef4444" : hpRatio < 0.5 ? "#fbbf24" : "#22c55e";

  // 패널/아바타 색상
  const panelBg = isYou ? "#0f172a" : "#1a0a0f";
  const avatarBg = isYou ? "#1e3a8a" : "#7f1d1d";
  const avatarFg = isYou ? COLORS.player : COLORS.bot;

  // 콤보 표시 정보 (level → 색상 + 라벨)
  const comboInfo = getComboInfo(player.combo);
  const comboColor = COMBO_COLORS[comboInfo.level] ?? COLORS.text;

  // 정타/오타 인사이드 글로우 효과
  const flashShadow =
    flashType === "correct"
      ? "inset 0 0 24px rgba(74, 222, 128, 0.28)"
      : flashType === "wrong"
      ? "inset 0 0 24px rgba(248, 113, 113, 0.35)"
      : "none";

  return (
    <div
      key={shakeKey ? `shake-${shakeKey}` : "still"}
      className="p-4 relative"
      style={{
        background: panelBg,
        boxShadow: flashShadow,
        transition: "box-shadow 0.1s",
        animation: shakeKey ? "battleShake 0.3s" : "none",
      }}
    >
      {/* SHIELD 활성 시 우측 상단에 카운트다운 뱃지 (3-D-3) */}
      {player.activeDebuff === "SHIELD" && (
        <ShieldBadge debuffEndsAt={player.debuffEndsAt} />
      )}
      {/* 헤더: 아바타 + 이름 + HP */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0"
          style={{ background: avatarBg, color: avatarFg }}
        >
          {isYou ? "YOU" : "BOT"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[15px] mb-1 truncate">{playerName}</div>
          <div className="flex items-center gap-2 relative">
            <div
              className="flex-1 h-4 rounded overflow-hidden"
              style={{ background: COLORS.gameSurface }}
            >
              <div
                className="h-full"
                style={{
                  width: `${Math.max(0, hpRatio * 100)}%`,
                  background: hpColor,
                  transition: "width 0.3s, background 0.3s",
                }}
              />
            </div>
            <span className="text-[13px] font-semibold min-w-[60px] text-right">
              {Math.ceil(Math.max(0, player.hp))}/100
            </span>
            {/* 데미지/회복 떠오름 텍스트 (HP row 우측 상단에 absolute) */}
            {damages.map((d) => (
              <DamageText key={d.id} amount={d.amount} />
            ))}
          </div>
        </div>
      </div>

      {/* 디버프 게이지 (HP 아래, 코드 영역 위 — 원본 .debuff-row 399~414줄) */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px]" style={{ color: COLORS.gameTextDim, minWidth: 42 }}>
          DEBUFF
        </span>
        <div
          className="flex-1 rounded-full overflow-hidden"
          style={{ height: 6, background: COLORS.gameSurface }}
        >
          <div
            className="h-full"
            style={{
              width: `${Math.max(0, Math.min(100, player.debuffGauge))}%`,
              background: "#a855f7",
              transition: "width 0.2s",
            }}
          />
        </div>
        <span
          className="text-[11px] font-semibold text-right"
          style={{
            minWidth: 56,
            color: player.debuffGauge >= 100 ? "#a855f7" : COLORS.gameTextMuted,
          }}
        >
          {player.debuffGauge >= 100
            ? "READY!"
            : `${Math.round(player.debuffGauge)}%`}
        </span>
      </div>

      {/* 코드 영역 */}
      <CodeArea
        code={code}
        cursor={player.cursor}
        isFogged={player.isFogged}
        isFrozen={player.isFrozen}
      />

      {/* 통계 — COMBO 실값 + 라벨 칩 (3-C에서 추가). WPM은 ③ 단계에서 실값으로 교체 예정 */}
      <div
        className="mt-3 px-3.5 py-2.5 rounded-md flex items-center justify-between"
        style={{ background: COLORS.gameSurface }}
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span
              className="text-[9px] tracking-[0.08em]"
              style={{ color: COLORS.gameTextDim }}
            >
              COMBO
            </span>
            <span
              className="text-[22px] font-bold leading-none mt-0.5"
              style={{ color: comboColor }}
            >
              ×{player.combo}
            </span>
          </div>
          {comboInfo.label && (
            <span
              className="text-[11px] font-semibold rounded"
              style={{
                background: "#422006",
                color: "#fbbf24",
                padding: "4px 10px",
              }}
            >
              {comboInfo.label}
            </span>
          )}
        </div>
        <div className="flex flex-col items-end">
          <span
            className="text-[9px] tracking-[0.08em]"
            style={{ color: COLORS.gameTextDim }}
          >
            WPM
          </span>
          <span className="text-[18px] font-bold leading-none mt-0.5">
            {calculateWpm(player.correctCount, elapsedSec)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PlayerPanel;

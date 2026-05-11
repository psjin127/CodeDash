// CodeDash Battle - 결과 화면 (단계 4)
// 원본: codedash_battle_demo_7.html
//   #result 마크업 867~893 / .verdict CSS 564~598 / .result-stats 600~622 / endBattle 2679~2726
// 일반 모드 전용. 랭킹 모드 결과 화면은 단계 5에서 별도 추가 예정.

import { COLORS } from "./battleColors";
import {
  calculateAccuracy,
  calculateWpm,
  formatBattleDuration,
} from "./battleHelpers";
import { INITIAL_HP } from "./data/battleConstants";

// VERDICT 라벨 + 색상
const VERDICT = {
  WIN: { label: "🎉 VICTORY!", color: "#4ade80" },
  LOSE: { label: "😢 DEFEAT", color: "#f87171" },
  DRAW: { label: "🤝 DRAW", color: "#fbbf24" },
};

// finishedBy + result 기반 서브타이틀 (원본 demo 2695~2711줄 그대로)
const buildSubtitle = (result, finishedBy, playerName) => {
  if (result === "WIN") {
    if (finishedBy === "you") return "🎉 코드를 먼저 완성! HP 우세로 승리!";
    if (finishedBy === "bot") return "🎉 봇이 코드를 끝냈지만 당신의 HP가 더 높습니다!";
    return `🎉 ${playerName} 승리!`;
  }
  if (result === "LOSE") {
    if (finishedBy === "bot") return "😢 봇이 먼저 코드를 완성했고 HP도 높습니다";
    if (finishedBy === "you") return "😢 코드는 먼저 끝냈지만 봇의 HP가 더 높습니다";
    return "😢 다시 도전하세요";
  }
  // DRAW
  if (finishedBy) return "🤝 HP가 같습니다 — 무승부!";
  return "🤝 무승부";
};

// 단일 stat 행 — 라벨 + 사람 값 + 봇 값 (양쪽 색상 다르게)
const StatRow = ({ label, you, bot, highlight }) => (
  <div
    className="flex items-center justify-between py-2"
    style={{ borderBottom: `1px dashed ${COLORS.border}` }}
  >
    <span style={{ color: COLORS.textDim, fontSize: 12, letterSpacing: "0.05em" }}>
      {label}
    </span>
    <div className="flex items-center gap-8">
      <span
        className="font-bold"
        style={{
          color: highlight === "you" ? COLORS.accent : COLORS.player,
          minWidth: 80,
          textAlign: "right",
          fontSize: 16,
        }}
      >
        {you}
      </span>
      <span
        className="font-bold"
        style={{
          color: highlight === "bot" ? COLORS.accent : COLORS.bot,
          minWidth: 80,
          textAlign: "right",
          fontSize: 16,
        }}
      >
        {bot}
      </span>
    </div>
  </div>
);

// 두 값 비교 → 우세한 쪽 highlight (동일하면 null)
const cmpHighlight = (you, bot) => (you > bot ? "you" : bot > you ? "bot" : null);

const ResultScreen = ({
  result,
  finishedBy,
  stats,
  playerName,
  botName,
  onRetry,
  onBackToModeSelect,
}) => {
  const verdict = VERDICT[result] || VERDICT.DRAW;
  const subtitle = buildSubtitle(result, finishedBy, playerName);

  // 파생 통계
  const youWpm = calculateWpm(stats.you.correctCount, stats.elapsedSec);
  const botWpm = calculateWpm(stats.bot.correctCount, stats.elapsedSec);
  const youAcc = calculateAccuracy(stats.you.correctCount, stats.you.totalKeys);
  const botAcc = calculateAccuracy(stats.bot.correctCount, stats.bot.totalKeys);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="w-full" style={{ maxWidth: 640 }}>
        {/* VERDICT */}
        <div className="text-center mb-6">
          <h1
            className="font-extrabold mb-3"
            style={{
              color: verdict.color,
              fontSize: 72,
              lineHeight: 1,
              textShadow: `0 0 32px ${verdict.color}55`,
            }}
          >
            {verdict.label}
          </h1>
          <p
            className="text-base"
            style={{ color: COLORS.textMuted, marginBottom: 8 }}
          >
            {subtitle}
          </p>
          <div style={{ color: COLORS.accent, fontSize: 14 }}>
            ⏱ {formatBattleDuration(stats.elapsedSec)}
          </div>
        </div>

        {/* 사람·봇 비교 카드 */}
        <div
          className="rounded-xl p-6 mb-6"
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          {/* 헤더: 양쪽 이름 */}
          <div
            className="flex items-center justify-between pb-3 mb-3"
            style={{ borderBottom: `1px solid ${COLORS.border}` }}
          >
            <span
              style={{
                color: COLORS.textDim,
                fontSize: 11,
                letterSpacing: "0.08em",
                fontWeight: 600,
              }}
            >
              STATS
            </span>
            <div className="flex items-center gap-8">
              <span
                className="font-bold"
                style={{ color: COLORS.player, minWidth: 80, textAlign: "right" }}
              >
                {playerName}
              </span>
              <span
                className="font-bold"
                style={{ color: COLORS.bot, minWidth: 80, textAlign: "right" }}
              >
                {botName}
              </span>
            </div>
          </div>

          {/* stat 6종 — 우세한 쪽 강조 */}
          <StatRow
            label="HP 잔량"
            you={`${Math.ceil(Math.max(0, stats.you.hp))}/${INITIAL_HP}`}
            bot={`${Math.ceil(Math.max(0, stats.bot.hp))}/${INITIAL_HP}`}
            highlight={cmpHighlight(stats.you.hp, stats.bot.hp)}
          />
          <StatRow
            label="WPM"
            you={youWpm}
            bot={botWpm}
            highlight={cmpHighlight(youWpm, botWpm)}
          />
          <StatRow
            label="정확도"
            you={`${youAcc}%`}
            bot={`${botAcc}%`}
            highlight={cmpHighlight(youAcc, botAcc)}
          />
          <StatRow
            label="최대 콤보"
            you={`×${stats.you.maxCombo}`}
            bot={`×${stats.bot.maxCombo}`}
            highlight={cmpHighlight(stats.you.maxCombo, stats.bot.maxCombo)}
          />
          <StatRow
            label="디버프 사용"
            you={`${stats.you.debuffsUsed}회`}
            bot={`${stats.bot.debuffsUsed}회`}
            highlight={null}
          />
          <StatRow
            label="총 타자수"
            you={stats.you.totalKeys}
            bot={stats.bot.totalKeys}
            highlight={null}
          />
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onRetry}
            className="rounded-lg font-bold transition-all hover:brightness-110 hover:-translate-y-0.5"
            style={{
              background: COLORS.accent,
              color: COLORS.accentDark,
              border: "none",
              padding: "12px 24px",
              fontSize: 15,
            }}
          >
            ⚔️ 다시 도전
          </button>
          <button
            onClick={onBackToModeSelect}
            className="rounded-lg font-semibold transition-all hover:brightness-110"
            style={{
              background: COLORS.surface,
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              padding: "12px 24px",
              fontSize: 15,
            }}
          >
            ← 모드 선택으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;

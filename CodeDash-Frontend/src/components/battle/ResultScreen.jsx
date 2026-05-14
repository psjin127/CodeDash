import {
  calculateAccuracy,
  calculateWpm,
  formatBattleDuration,
} from "./battleHelpers";

const VERDICT = {
  WIN: {
    label: "VICTORY!",
    emoji: "🏆",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
  },
  LOSE: {
    label: "DEFEAT",
    emoji: "💥",
    colorClass: "text-red-500",
    bgClass: "bg-red-50",
  },
  DRAW: {
    label: "DRAW",
    emoji: "🤝",
    colorClass: "text-amber-500",
    bgClass: "bg-amber-50",
  },
};

const buildSubtitle = (result, finishedBy, playerName) => {
  if (result === "WIN") {
    if (finishedBy === "you") return "코드를 먼저 완성하고 HP 우세로 승리했습니다.";
    if (finishedBy === "bot") return "봇이 코드를 끝냈지만 당신의 HP가 더 높습니다.";
    return `${playerName} 승리!`;
  }

  if (result === "LOSE") {
    if (finishedBy === "bot") return "봇이 먼저 코드를 완성했고 HP도 높습니다.";
    if (finishedBy === "you") return "코드는 먼저 끝냈지만 봇의 HP가 더 높습니다.";
    return "다시 도전해보세요.";
  }

  if (finishedBy) return "HP가 같아 무승부입니다.";
  return "무승부입니다.";
};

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

  const youWpm = calculateWpm(stats.you.correctCount, stats.elapsedSec);
  const botWpm = calculateWpm(stats.bot.correctCount, stats.elapsedSec);
  const youAcc = calculateAccuracy(stats.you.correctCount, stats.you.totalKeys);
  const botAcc = calculateAccuracy(stats.bot.correctCount, stats.bot.totalKeys);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div
            className={[
              "mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] text-5xl",
              verdict.bgClass,
            ].join(" ")}
          >
            {verdict.emoji}
          </div>

          <h1
            className={[
              "mt-6 text-6xl font-black tracking-tight",
              verdict.colorClass,
            ].join(" ")}
          >
            {verdict.label}
          </h1>

          <p className="mt-4 text-lg font-semibold text-slate-500">
            {subtitle}
          </p>

          <p className="mt-3 inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">
            ⏱ {formatBattleDuration(stats.elapsedSec)}
          </p>
        </section>

        <section className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
                Battle Stats
              </p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">
                전투 결과 비교
              </h2>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200">
            <div className="grid grid-cols-3 bg-slate-50 px-5 py-4 text-xs font-black uppercase tracking-widest text-slate-400">
              <span>STATS</span>
              <span className="text-center text-blue-600">{playerName}</span>
              <span className="text-center text-red-500">{botName}</span>
            </div>

            <StatRow label="HP" you={Math.ceil(stats.you.hp)} bot={Math.ceil(stats.bot.hp)} />
            <StatRow label="WPM" you={youWpm} bot={botWpm} />
            <StatRow label="Accuracy" you={`${youAcc}%`} bot={`${botAcc}%`} />
            <StatRow label="Correct" you={stats.you.correctCount} bot={stats.bot.correctCount} />
            <StatRow label="Max Combo" you={`×${stats.you.maxCombo}`} bot={`×${stats.bot.maxCombo}`} />
            <StatRow label="Debuffs" you={stats.you.debuffsUsed} bot={stats.bot.debuffsUsed} />
          </div>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-2xl bg-blue-600 px-6 py-4 text-base font-black text-white shadow-sm transition hover:bg-blue-700"
          >
            ⚔️ 다시 도전
          </button>

          <button
            type="button"
            onClick={onBackToModeSelect}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-black text-slate-600 transition hover:bg-slate-50"
          >
            ← 모드 선택으로
          </button>
        </div>
      </div>
    </main>
  );
};

const StatRow = ({ label, you, bot }) => (
  <div className="grid grid-cols-3 border-t border-slate-100 px-5 py-4 text-sm font-bold">
    <span className="text-slate-500">{label}</span>
    <span className="text-center text-blue-600">{you}</span>
    <span className="text-center text-red-500">{bot}</span>
  </div>
);

export default ResultScreen;
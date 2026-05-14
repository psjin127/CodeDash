import { useEffect, useState } from "react";

const VS_DURATION_MS = 1500;
const COUNT_STEP_MS = 700;
const COUNT_STEPS = ["3", "2", "1", "GO!"];
const TOTAL_PHASES = 1 + COUNT_STEPS.length;

const VsIntroScreen = ({ playerName, botName, onComplete }) => {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const isVs = phaseIndex === 0;
    const duration = isVs ? VS_DURATION_MS : COUNT_STEP_MS;

    const timer = setTimeout(() => {
      if (phaseIndex + 1 < TOTAL_PHASES) {
        setPhaseIndex(phaseIndex + 1);
      } else {
        onComplete();
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [phaseIndex, onComplete]);

  const isVs = phaseIndex === 0;
  const countText = COUNT_STEPS[phaseIndex - 1];

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <style>
        {`
          @keyframes vsPop {
            0% {
              opacity: 0;
              transform: scale(0.86) translateY(20px);
            }
            45% {
              opacity: 1;
              transform: scale(1.04) translateY(0);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }

          @keyframes countPulse {
            0% {
              opacity: 0;
              transform: scale(0.7);
            }
            40% {
              opacity: 1;
              transform: scale(1.08);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>

      {isVs ? (
        <section
          className="w-full max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-2xl"
          style={{ animation: "vsPop 0.45s ease-out both" }}
        >
          <p className="text-sm font-black uppercase tracking-[0.3em] text-blue-600">
            Battle Start
          </p>

          <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-5">
            <PlayerName label="Player" name={playerName} color="blue" />

            <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-blue-600 text-4xl font-black text-white shadow-sm">
              VS
            </div>

            <PlayerName label="Opponent" name={botName} color="red" />
          </div>

          <p className="mt-8 text-base font-semibold text-slate-500">
            잠시 후 전투가 시작됩니다. 키보드 입력에 집중하세요.
          </p>
        </section>
      ) : (
        <section
          key={phaseIndex}
          className="text-center"
          style={{ animation: "countPulse 0.28s ease-out both" }}
        >
          <p className="text-sm font-black uppercase tracking-[0.3em] text-blue-600">
            Get Ready
          </p>

          <h1 className="mt-4 text-8xl font-black tracking-tight text-blue-600 md:text-9xl">
            {countText}
          </h1>
        </section>
      )}
    </main>
  );
};

const PlayerName = ({ label, name, color }) => (
  <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
    <p
      className={[
        "text-xs font-black uppercase tracking-widest",
        color === "blue" ? "text-blue-600" : "text-red-500",
      ].join(" ")}
    >
      {label}
    </p>
    <p className="mt-2 text-2xl font-black text-slate-950">{name}</p>
  </div>
);

export default VsIntroScreen;
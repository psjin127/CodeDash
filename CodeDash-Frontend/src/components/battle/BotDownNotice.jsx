import { useEffect } from "react";

const BotDownNotice = ({ botIdx, onDone }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone?.();
    }, 1200);

    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <style>
        {`
          @keyframes battleNoticePop {
            0% {
              opacity: 0;
              transform: scale(0.85) translateY(16px);
            }
            20% {
              opacity: 1;
              transform: scale(1.05) translateY(0);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
        `}
      </style>

      <section
        className="w-full max-w-xl rounded-[2rem] border border-blue-100 bg-white p-10 text-center shadow-2xl"
        style={{ animation: "battleNoticePop 0.45s ease-out both" }}
      >
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-4xl">
          ⚔️
        </div>

        <p className="mt-6 text-sm font-black uppercase tracking-[0.3em] text-blue-600">
          Battle Clear
        </p>

        <h1 className="mt-3 text-5xl font-black tracking-tight text-slate-950">
          BOT {botIdx} DOWN!
        </h1>

        <p className="mt-4 text-base font-semibold text-slate-500">
          다음 상대가 곧 등장합니다. 전투 흐름을 유지하세요.
        </p>

        <div className="mt-8 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full animate-[botDownProgress_1.2s_linear_forwards] rounded-full bg-blue-600" />
        </div>

        <style>
          {`
            @keyframes botDownProgress {
              from { transform: translateX(-100%); }
              to { transform: translateX(0); }
            }
          `}
        </style>
      </section>
    </main>
  );
};

export default BotDownNotice;
import { useState } from "react";
import RankingsModal from "./RankingsModal";
import { Link } from "react-router-dom";

const LANGUAGES = [
  { key: "C", icon: "C", name: "C 언어", sub: "시스템 / 입문" },
  { key: "Python", icon: "PY", name: "Python", sub: "추천" },
  { key: "Java", icon: "☕", name: "Java", sub: "객체지향" },
];

const RULES = [
  {
    icon: "⚔️",
    title: "연속 전투",
    text: "봇을 쓰러뜨리면 더 강한 봇이 등장합니다.",
  },
  {
    icon: "❤️",
    title: "HP 유지",
    text: "봇 사이에 HP가 완전히 회복되지 않고 전투 상처가 누적됩니다.",
  },
  {
    icon: "⌨️",
    title: "종료 조건",
    text: "당신의 HP가 0이 되거나 코드를 다 친 시점에 세션이 종료됩니다.",
  },
  {
    icon: "🏆",
    title: "기록 경쟁",
    text: "처치한 봇 수, 최고 콤보, 최고 WPM, 총 타자수가 기록됩니다.",
  },
];

const RankingLobbyScreen = ({ onBack, onStart }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [showRankings, setShowRankings] = useState(false);

  const canStart = selectedLanguage !== null;
  const canPreview = selectedLanguage !== null;

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
                Ranking Challenge
              </p>
              <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">
                🏆 랭킹 모드
              </h1>
              <p className="mt-3 max-w-2xl text-base font-semibold leading-7 text-slate-500">
                끝없이 강해지는 봇과 대결하며 최고 기록에 도전하세요.
              </p>
            </div>

            <button
              type="button"
              onClick={onBack}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
            >
              ← 모드 선택
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-widest text-blue-600">
              Rules
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">
              랭킹 모드 규칙
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {RULES.map(({ icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                    {icon}
                  </div>
                  <h3 className="mt-4 text-lg font-black text-slate-950">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-black uppercase tracking-widest text-blue-600">
              Select Language
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">
              언어 선택
            </h2>

            <div className="mt-6 space-y-3">
              {LANGUAGES.map(({ key, icon, name, sub }) => {
                const isSelected = selectedLanguage === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedLanguage(key)}
                    className={[
                      "flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                      isSelected
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                        : "border-slate-200 bg-white hover:border-blue-200",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={[
                          "flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-black",
                          isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600",
                        ].join(" ")}
                      >
                        {icon}
                      </div>

                      <div>
                        <p className="font-black text-slate-950">{name}</p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          {sub}
                        </p>
                      </div>
                    </div>

                    <span
                      className={[
                        "h-3 w-3 rounded-full",
                        isSelected ? "bg-blue-600" : "bg-slate-300",
                      ].join(" ")}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onStart(selectedLanguage)}
              disabled={!canStart}
              className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-4 text-base font-black text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ⚔️ 도전 시작 →
            </button>

            <button
              type="button"
              onClick={() => setShowRankings(true)}
              disabled={!canPreview}
              className="mt-3 w-full rounded-2xl border border-blue-200 bg-white px-5 py-4 text-sm font-black text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              랭킹 확인
            </button>
            <Link
              to="/expo/ranking"
              className="mt-3 block w-full rounded-2xl border-2 border-blue-200 bg-white px-5 py-3 text-center text-sm font-bold text-blue-600 transition-all hover:bg-blue-50 hover:shadow-md"
            >
              📊 통합 랭킹 보기
            </Link>
          </section>
        </div>
      </div>

      <RankingsModal
        isOpen={showRankings}
        onClose={() => setShowRankings(false)}
        language={selectedLanguage}
      />
    </main>
  );
};

export default RankingLobbyScreen;
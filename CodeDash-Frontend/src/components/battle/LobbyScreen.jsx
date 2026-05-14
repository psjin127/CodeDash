import { useEffect, useMemo, useState } from "react";
import { BATTLE_CODES } from "./data/battleCodes";
import { BOT_DIFFICULTIES } from "./data/battleConstants";

const LANGUAGES = [
  { key: "C", icon: "C", name: "C 언어", sub: "시스템 / 입문" },
  { key: "Python", icon: "PY", name: "Python", sub: "추천" },
  { key: "Java", icon: "☕", name: "Java", sub: "객체지향" },
];

const DIFFICULTIES = [
  { key: "EASY", name: BOT_DIFFICULTIES.EASY.name, sub: "초보자용" },
  { key: "NORMAL", name: BOT_DIFFICULTIES.NORMAL.name, sub: "추천" },
  { key: "HARD", name: BOT_DIFFICULTIES.HARD.name, sub: "도전자용" },
];

const LENGTH_FILTERS = [
  { key: "ALL", label: "전체", sub: "모든 코드" },
  { key: "short", label: "Short", sub: "빠른 연습" },
  { key: "mid", label: "Mid", sub: "기본" },
  { key: "long", label: "Long", sub: "심화" },
];

const LobbyScreen = ({ onBack, onStart }) => {
  const [selectedLanguage, setSelectedLanguage] = useState("C");
  const [selectedDifficulty, setSelectedDifficulty] = useState("NORMAL");
  const [selectedLength, setSelectedLength] = useState("ALL");
  const [selectedCodeId, setSelectedCodeId] = useState("c-short-easy-1");

  const filteredCodes = useMemo(
    () =>
      BATTLE_CODES.filter(
        (code) =>
          code.language === selectedLanguage &&
          (selectedLength === "ALL" || code.length === selectedLength)
      ),
    [selectedLanguage, selectedLength]
  );

  useEffect(() => {
    if (filteredCodes.length === 0) return;

    if (!filteredCodes.find((code) => code.id === selectedCodeId)) {
      setSelectedCodeId(filteredCodes[0].id);
    }
  }, [filteredCodes, selectedCodeId]);

  const selectedCode = filteredCodes.find((code) => code.id === selectedCodeId);

  const canStart =
    !!selectedLanguage &&
    !!selectedDifficulty &&
    !!selectedCodeId &&
    !!selectedCode;

  const handleStart = () => {
    if (!canStart) return;

    onStart(selectedLanguage, selectedDifficulty, selectedCodeId);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <style>
        {`
          .codedash-lobby-scroll::-webkit-scrollbar {
            width: 8px;
          }

          .codedash-lobby-scroll::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 999px;
          }

          .codedash-lobby-scroll::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 999px;
          }

          .codedash-lobby-scroll::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        `}
      </style>

      <div className="mx-auto max-w-7xl">
        <section className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
                Normal Battle
              </p>

              <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">
                ⚔️ CodeDash Battle
              </h1>

              <p className="mt-3 max-w-2xl text-base font-semibold leading-7 text-slate-500">
                언어, 봇 난이도, 코드 길이를 선택한 뒤 봇과 1:1 코드
                타이핑 대결을 진행합니다.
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

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-6">
            <Section
              title="언어 선택"
              subtitle="대결에 사용할 코드 언어를 선택하세요."
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-1">
                {LANGUAGES.map(({ key, icon, name, sub }) => (
                  <OptionCard
                    key={key}
                    isSelected={selectedLanguage === key}
                    onClick={() => setSelectedLanguage(key)}
                    icon={icon}
                    label={name}
                    sub={sub}
                  />
                ))}
              </div>
            </Section>

            <Section
              title="봇 난이도"
              subtitle="상대할 봇의 타자 속도와 정확도를 선택하세요."
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-1">
                {DIFFICULTIES.map(({ key, name, sub }) => (
                  <OptionCard
                    key={key}
                    isSelected={selectedDifficulty === key}
                    onClick={() => setSelectedDifficulty(key)}
                    label={name}
                    sub={sub}
                  />
                ))}
              </div>
            </Section>

            <Section
              title="코드 길이"
              subtitle="연습하고 싶은 코드 길이를 고르세요."
            >
              <div className="grid grid-cols-2 gap-3">
                {LENGTH_FILTERS.map(({ key, label, sub }) => (
                  <OptionCard
                    key={key}
                    isSelected={selectedLength === key}
                    onClick={() => setSelectedLength(key)}
                    label={label}
                    sub={sub}
                    compact
                  />
                ))}
              </div>
            </Section>
          </div>

          <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                <div>
                  <h2 className="text-xl font-black text-slate-950">
                    코드 문제 선택
                  </h2>

                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    선택한 조건에 맞는 배틀 코드를 고르세요.
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-600">
                  {filteredCodes.length}개 문제
                </span>
              </div>

              {filteredCodes.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                  <p className="text-lg font-black text-slate-700">
                    해당 조건의 코드가 없습니다.
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-400">
                    다른 언어 또는 길이를 선택해보세요.
                  </p>
                </div>
              ) : (
                <div className="codedash-lobby-scroll max-h-[360px] overflow-y-auto pr-2">
                  <div className="grid grid-cols-1 gap-3">
                    {filteredCodes.map((code) => (
                      <CodeCard
                        key={code.id}
                        code={code}
                        isSelected={selectedCodeId === code.id}
                        onClick={() => setSelectedCodeId(code.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-blue-100 bg-blue-50 p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">
                    Ready
                  </p>

                  <h3 className="mt-2 text-2xl font-black text-slate-950">
                    전투 준비 완료
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    코드를 먼저 완성하거나 상대 HP를 0으로 만들면
                    승리합니다.
                  </p>

                  {selectedCode && (
                    <p className="mt-3 inline-flex rounded-full bg-white px-4 py-2 text-xs font-black text-slate-500">
                      선택한 문제: {selectedCode.title}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleStart}
                  disabled={!canStart}
                  className="rounded-2xl bg-blue-600 px-8 py-4 text-base font-black text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ⚔️ 전투 시작 →
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

const Section = ({ title, subtitle, children }) => (
  <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
    <div className="mb-5">
      <h2 className="text-xl font-black text-slate-950">{title}</h2>

      {subtitle && (
        <p className="mt-1 text-sm font-semibold text-slate-500">
          {subtitle}
        </p>
      )}
    </div>

    {children}
  </section>
);

const OptionCard = ({
  isSelected,
  onClick,
  icon,
  label,
  sub,
  compact = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={[
      "rounded-2xl border bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
      compact ? "px-4 py-3" : "px-5 py-4",
      isSelected
        ? "border-blue-600 bg-blue-50 shadow-sm ring-2 ring-blue-100"
        : "border-slate-200 hover:border-blue-200",
    ].join(" ")}
  >
    <div className="flex items-center gap-3">
      {icon && (
        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black",
            isSelected
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {icon}
        </div>
      )}

      <div>
        <p className="font-black text-slate-950">{label}</p>

        {sub && (
          <p className="mt-1 text-xs font-semibold text-slate-500">
            {sub}
          </p>
        )}
      </div>
    </div>
  </button>
);

const CodeCard = ({ code, isSelected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={[
      "rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
      isSelected
        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
        : "border-slate-200 bg-white hover:border-blue-200",
    ].join(" ")}
  >
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="flex items-center gap-2 text-base font-black text-slate-950">
          <span
            className={[
              "h-2.5 w-2.5 rounded-full",
              isSelected ? "bg-blue-600" : "bg-slate-300",
            ].join(" ")}
          />
          {code.title}
        </p>

        <p className="mt-2 text-sm font-semibold text-slate-500">
          {code.language} · {code.length} · {code.difficulty}
        </p>
      </div>

      <div className="flex gap-2">
        <Badge>{code.language}</Badge>
        <Badge>{code.difficulty}</Badge>
      </div>
    </div>
  </button>
);

const Badge = ({ children }) => (
  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
    {children}
  </span>
);

export default LobbyScreen;
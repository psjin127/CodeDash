// CodeDash Battle - 일반 모드 로비 화면
// 원본: codedash_battle_demo_7.html (678~702줄 마크업, 2055~2150줄 렌더링 로직)
// 언어 / 봇 난이도 / 코드 길이 / 코드 문제 선택 후 전투 시작
// 길이 필터는 원본에 없던 강화 기능 (사용자 요청)

import { useEffect, useMemo, useState } from "react";
import { BATTLE_CODES } from "./data/battleCodes";
import { BOT_DIFFICULTIES } from "./data/battleConstants";

const LANGUAGES = [
  { key: "C",      icon: "🔵", name: "C 언어", sub: "시스템 / 입문" },
  { key: "Python", icon: "🐍", name: "Python", sub: "추천" },
  { key: "Java",   icon: "☕", name: "Java",   sub: "객체지향" },
];

// BOT_DIFFICULTIES의 EASY/NORMAL/HARD만 노출 (RANKING은 랭킹 모드 내부용)
// 우측 보조 텍스트는 단순화 (WPM/accuracy 자세 정보는 제거)
const DIFFICULTIES = [
  { key: "EASY",   name: BOT_DIFFICULTIES.EASY.name,   sub: "초보자용" },
  { key: "NORMAL", name: BOT_DIFFICULTIES.NORMAL.name, sub: "추천" },
  { key: "HARD",   name: BOT_DIFFICULTIES.HARD.name,   sub: "도전자용" },
];

const LENGTH_FILTERS = [
  { key: "ALL",   label: "전체",  sub: "모든 코드 보기" },
  { key: "short", label: "Short", sub: "빠른 연습" },
  { key: "mid",   label: "Mid",   sub: "기본" },
  { key: "long",  label: "Long",  sub: "심화" },
];

// 라이트 톤 뱃지 색상 (메인 사이트 통합 — Tailwind 50/700 페어)
const BADGE_COLORS = {
  lang:   { bg: "#dbeafe", fg: "#1d4ed8" }, // blue-100/blue-700
  length: { bg: "#e0e7ff", fg: "#4338ca" }, // indigo-100/indigo-700
  Easy:   { bg: "#dcfce7", fg: "#15803d" }, // emerald-100/emerald-700
  Hard:   { bg: "#fee2e2", fg: "#b91c1c" }, // red-100/red-700
};

const LobbyScreen = ({ onBack, onStart }) => {
  // 원본 초기값: language="C", difficulty="NORMAL", code="c-short-easy-1"
  const [selectedLanguage, setSelectedLanguage] = useState("C");
  const [selectedDifficulty, setSelectedDifficulty] = useState("NORMAL");
  const [selectedLength, setSelectedLength] = useState("ALL");
  const [selectedCodeId, setSelectedCodeId] = useState("c-short-easy-1");

  // 언어 + 길이 필터에 매칭되는 코드들 (원본: renderCodeList 2106줄)
  const filteredCodes = useMemo(
    () =>
      BATTLE_CODES.filter(
        (c) =>
          c.language === selectedLanguage &&
          (selectedLength === "ALL" || c.length === selectedLength)
      ),
    [selectedLanguage, selectedLength]
  );

  // 필터 변경으로 현재 선택값이 사라지면 첫 코드로 자동 보정
  useEffect(() => {
    if (filteredCodes.length === 0) return;
    if (!filteredCodes.find((c) => c.id === selectedCodeId)) {
      setSelectedCodeId(filteredCodes[0].id);
    }
  }, [filteredCodes, selectedCodeId]);

  const canStart =
    !!selectedLanguage &&
    !!selectedDifficulty &&
    !!filteredCodes.find((c) => c.id === selectedCodeId);

  const handleStart = () => {
    if (!canStart) return;
    onStart(selectedLanguage, selectedDifficulty, selectedCodeId);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 pb-12 pt-28 text-slate-900">
      <div className="mx-auto max-w-[600px] text-center">
        {/* 뒤로가기는 사이트 헤더 메뉴로 일원화 — 페이지 내 별도 버튼 제거 */}

        {/* 제목 */}
        <h1 className="mb-2 text-4xl font-extrabold text-amber-500 md:text-5xl">
          ⚔️ CodeDash Battle
        </h1>
        <p className="mb-10 text-sm text-slate-600">
          🎮 일반 모드
        </p>

        <div className="space-y-5">
          {/* 💻 언어 선택 */}
          <Section title="💻 언어 선택">
            <div className="grid grid-cols-3 gap-3">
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

          {/* 🤖 봇 난이도 */}
          <Section title="🤖 봇 난이도">
            <div className="grid grid-cols-3 gap-3">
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

          {/* 📏 코드 길이 */}
          <Section title="📏 코드 길이">
            <div className="grid grid-cols-4 gap-2">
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

          {/* 📝 코드 문제 */}
          <Section title={`📝 코드 문제 (${filteredCodes.length}개)`}>
            {filteredCodes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-6 text-xs text-slate-500">
                해당 조건의 코드가 없습니다.
              </div>
            ) : (
              <div className="grid max-h-[280px] grid-cols-2 gap-2.5 overflow-y-auto pr-1">
                {filteredCodes.map((code) => (
                  <CodeCard
                    key={code.id}
                    code={code}
                    isSelected={selectedCodeId === code.id}
                    onClick={() => setSelectedCodeId(code.id)}
                  />
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* 전투 시작 */}
        <button
          type="button"
          onClick={handleStart}
          disabled={!canStart}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-lg"
        >
          ⚔️ 전투 시작 →
        </button>

        <p className="mt-5 text-[11px] text-slate-500">
          🏁 코드를 먼저 완성하거나 상대 HP를 0으로 만들면 승리!
        </p>
      </div>
    </div>
  );
};

// ----------------- 보조 컴포넌트 -----------------

// 섹션을 독립 박스로 감싸 시각 분리 (PracticeListPage Step 01 패턴 참고)
const Section = ({ title, children }) => (
  <section className="rounded-3xl bg-slate-100 p-6 text-left">
    <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
      {title}
    </h2>
    {children}
  </section>
);

// 가운데 정렬 카드 (아이콘 + 이름 + sub 작은 글씨)
// compact=true: 길이 카드용 (작은 padding, 아이콘 없음, 작은 폰트)
// 모서리 잘림 방지를 위해 border-2 사용 (두께 항상 유지 → layout shift 0)
const OptionCard = ({ isSelected, onClick, icon, label, sub, compact = false }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-2xl bg-white text-center transition-all ${
      compact ? "px-2 py-2.5" : "px-3 py-4"
    } ${
      isSelected
        ? "border-2 border-blue-600 shadow-md"
        : "border-2 border-slate-200 hover:border-slate-300 hover:shadow-sm"
    }`}
  >
    {icon && (
      <div className={compact ? "mb-1 text-xl" : "mb-2 text-3xl"}>{icon}</div>
    )}
    <div
      className={`font-bold text-slate-900 ${
        compact ? "text-xs" : "text-sm"
      }`}
    >
      {label}
    </div>
    {sub && (
      <div
        className={`mt-1 leading-tight ${
          compact ? "text-[10px]" : "text-xs"
        } ${
          isSelected ? "font-medium text-blue-600" : "text-slate-500"
        }`}
      >
        {sub}
      </div>
    )}
  </button>
);

// 코드 문제 카드 — 2열 grid 안에서 row 패턴 (compact: 점+제목 + 우측 뱃지)
const CodeCard = ({ code, isSelected, onClick }) => {
  const diffColor = BADGE_COLORS[code.difficulty] || BADGE_COLORS.Easy;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between rounded-2xl bg-white px-3 py-2.5 text-left transition-all ${
        isSelected
          ? "border-2 border-blue-600 shadow-md"
          : "border-2 border-slate-200 hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`shrink-0 text-xs ${
            isSelected ? "text-blue-600" : "text-slate-400"
          }`}
        >
          ●
        </span>
        <span className="truncate text-[13px] font-semibold text-slate-900">
          {code.title}
        </span>
      </div>
      <div className="ml-2 flex shrink-0 gap-1">
        <Badge {...BADGE_COLORS.lang}>{code.language}</Badge>
        <Badge {...BADGE_COLORS.length}>{code.length}</Badge>
        <Badge {...diffColor}>{code.difficulty}</Badge>
      </div>
    </button>
  );
};

const Badge = ({ bg, fg, children }) => (
  <span
    className="inline-block rounded-[3px] px-1.5 py-px text-[10px] font-medium"
    style={{ background: bg, color: fg }}
  >
    {children}
  </span>
);

export default LobbyScreen;

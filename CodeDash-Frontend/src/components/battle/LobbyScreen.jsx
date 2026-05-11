// CodeDash Battle - 일반 모드 로비 화면
// 원본: codedash_battle_demo_7.html (678~702줄 마크업, 2055~2150줄 렌더링 로직)
// 언어 / 봇 난이도 / 코드 길이 / 코드 문제 선택 후 전투 시작
// 길이 필터는 원본에 없던 강화 기능 (사용자 요청)

import { useEffect, useMemo, useState } from "react";
import { COLORS } from "./battleColors";
import { BATTLE_CODES } from "./data/battleCodes";
import { BOT_DIFFICULTIES } from "./data/battleConstants";

const LANGUAGES = [
  { key: "C",      icon: "🔵", name: "C 언어" },
  { key: "Python", icon: "🐍", name: "Python" },
  { key: "Java",   icon: "☕", name: "Java" },
];

// BOT_DIFFICULTIES의 EASY/NORMAL/HARD만 노출 (RANKING은 랭킹 모드 내부용)
const DIFFICULTIES = [
  { key: "EASY",   ...BOT_DIFFICULTIES.EASY },
  { key: "NORMAL", ...BOT_DIFFICULTIES.NORMAL },
  { key: "HARD",   ...BOT_DIFFICULTIES.HARD },
];

const LENGTH_FILTERS = [
  { key: "ALL",   label: "전체" },
  { key: "short", label: "Short" },
  { key: "mid",   label: "Mid" },
  { key: "long",  label: "Long" },
];

// 원본 CSS 뱃지 색상 (.badge.lang / .badge.length / .badge.diff-*)
// 단계 3에서 재사용되면 battleColors.js로 이전 예정
const BADGE_COLORS = {
  lang:   { bg: "#1e3a8a", fg: "#93c5fd" },
  length: { bg: "#312e81", fg: "#c4b5fd" },
  Easy:   { bg: "#14532d", fg: "#86efac" },
  Hard:   { bg: "#7f1d1d", fg: "#fca5a5" },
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
    <div
      className="min-h-screen px-6 py-20"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="relative max-w-[600px] mx-auto text-center">
        {/* 뒤로가기 */}
        <button
          onClick={onBack}
          className="absolute -top-12 left-0 px-4 py-2 rounded-lg text-xs transition-colors"
          style={{
            background: "transparent",
            color: COLORS.textMuted,
            border: `1px solid ${COLORS.border}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = COLORS.surface;
            e.currentTarget.style.color = COLORS.accent;
            e.currentTarget.style.borderColor = COLORS.accent;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = COLORS.textMuted;
            e.currentTarget.style.borderColor = COLORS.border;
          }}
        >
          ← 모드 선택
        </button>

        {/* 제목 */}
        <h1
          className="text-4xl md:text-5xl font-extrabold mb-2"
          style={{ color: COLORS.accent }}
        >
          ⚔️ CodeDash Battle
        </h1>
        <p className="text-sm mb-10" style={{ color: COLORS.textMuted }}>
          🎮 일반 모드
        </p>

        {/* 💻 언어 선택 */}
        <Section title="💻 언어 선택">
          <div className="grid grid-cols-3 gap-3">
            {LANGUAGES.map(({ key, icon, name }) => (
              <OptionCard
                key={key}
                isSelected={selectedLanguage === key}
                onClick={() => setSelectedLanguage(key)}
                className="py-4"
              >
                <div className="text-2xl mb-1">{icon}</div>
                <div className="text-sm font-semibold">{name}</div>
              </OptionCard>
            ))}
          </div>
        </Section>

        {/* 🤖 봇 난이도 */}
        <Section title="🤖 봇 난이도">
          <div className="grid grid-cols-3 gap-2.5">
            {DIFFICULTIES.map(({ key, name, description, wpmMin, wpmMax, accuracy }) => {
              const isSelected = selectedDifficulty === key;
              return (
                <OptionCard
                  key={key}
                  isSelected={isSelected}
                  onClick={() => setSelectedDifficulty(key)}
                  className="py-4 px-3"
                >
                  <div className="text-base font-semibold mb-1">{name}</div>
                  <div
                    className="text-[11px] leading-snug"
                    style={{
                      color: isSelected ? COLORS.accentDark : COLORS.textMuted,
                      opacity: isSelected ? 0.85 : 1,
                    }}
                  >
                    {description}
                  </div>
                  <div
                    className="text-[10px] mt-1.5"
                    style={{
                      color: isSelected ? COLORS.accentDark : COLORS.textDim,
                      opacity: isSelected ? 0.7 : 1,
                    }}
                  >
                    WPM {wpmMin}~{wpmMax} · 정확도 {Math.round(accuracy * 100)}%
                  </div>
                </OptionCard>
              );
            })}
          </div>
        </Section>

        {/* 📏 코드 길이 */}
        <Section title="📏 코드 길이">
          <div className="grid grid-cols-4 gap-2">
            {LENGTH_FILTERS.map(({ key, label }) => (
              <OptionCard
                key={key}
                isSelected={selectedLength === key}
                onClick={() => setSelectedLength(key)}
                className="py-2.5"
              >
                <div className="text-xs font-semibold">{label}</div>
              </OptionCard>
            ))}
          </div>
        </Section>

        {/* 📝 코드 문제 */}
        <Section title={`📝 코드 문제 (${filteredCodes.length}개)`}>
          {filteredCodes.length === 0 ? (
            <div
              className="rounded-lg py-6 text-xs"
              style={{
                background: COLORS.surface,
                border: `1px dashed ${COLORS.border}`,
                color: COLORS.textDim,
              }}
            >
              해당 조건의 코드가 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto pr-1">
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

        {/* 전투 시작 */}
        <button
          onClick={handleStart}
          disabled={!canStart}
          className="w-full py-3.5 rounded-lg text-base font-bold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:-translate-y-0.5 enabled:hover:brightness-110"
          style={{
            background: COLORS.accent,
            color: COLORS.accentDark,
            border: "none",
          }}
        >
          ⚔️ 전투 시작 →
        </button>

        <p className="mt-5 text-[11px]" style={{ color: COLORS.textDim }}>
          🏁 코드를 먼저 완성하거나 상대 HP를 0으로 만들면 승리!
        </p>
      </div>
    </div>
  );
};

// ----------------- 보조 컴포넌트 -----------------

const Section = ({ title, children }) => (
  <div className="mb-7 text-left">
    <h2
      className="text-sm font-semibold tracking-wider mb-3"
      style={{ color: COLORS.textMuted }}
    >
      {title}
    </h2>
    {children}
  </div>
);

// 언어/난이도/길이 공통 옵션 카드 (RankingLobby의 언어 카드와 동일 패턴)
const OptionCard = ({ isSelected, onClick, className = "", children }) => (
  <button
    onClick={onClick}
    className={`rounded-xl cursor-pointer transition-all duration-150 ${className}`}
    style={{
      background: isSelected ? COLORS.accent : COLORS.surface,
      border: `2px solid ${isSelected ? COLORS.accent : COLORS.border}`,
      color: isSelected ? COLORS.accentDark : COLORS.text,
    }}
  >
    {children}
  </button>
);

// 코드 문제 카드 (원본 .code-item 스타일: dark bg + 노란 보더)
const CodeCard = ({ code, isSelected, onClick }) => {
  const diffColor = BADGE_COLORS[code.difficulty] || BADGE_COLORS.Easy;
  return (
    <button
      onClick={onClick}
      onMouseEnter={(e) => {
        if (!isSelected) e.currentTarget.style.borderColor = COLORS.borderHover;
      }}
      onMouseLeave={(e) => {
        if (!isSelected) e.currentTarget.style.borderColor = COLORS.border;
      }}
      className="rounded-lg p-3 text-left transition-all duration-150"
      style={{
        background: isSelected ? "#2a2a2a" : COLORS.surface,
        border: `2px solid ${isSelected ? COLORS.accent : COLORS.border}`,
        color: COLORS.text,
      }}
    >
      <div className="font-semibold text-[13px] mb-2 truncate">{code.title}</div>
      <div className="flex flex-wrap gap-1">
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

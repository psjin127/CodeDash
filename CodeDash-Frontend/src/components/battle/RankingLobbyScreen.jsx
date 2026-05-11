// CodeDash Battle - 랭킹 모드 로비 화면
// 원본: codedash_battle_demo_7.html (708~738줄)
// 게임 규칙 안내 + 언어 선택 후 도전 시작

import { useState } from "react";
import { COLORS } from "./battleColors";

const LANGUAGES = [
  { key: "C",      icon: "🔵", name: "C 언어" },
  { key: "Python", icon: "🐍", name: "Python" },
  { key: "Java",   icon: "☕", name: "Java" },
];

const RULES = [
  { icon: "⚔️", text: "봇을 쓰러뜨리면 더 강한 봇 등장 (WPM +3, 정확도 +1%)" },
  { icon: "💔", text: "HP는 봇 사이에 회복되지 않습니다 (이전 전투 상처 누적)" },
  { icon: "🏁", text: "당신이 죽거나 코드를 다 친 시점에 게임 종료" },
  { icon: "📊", text: "처치한 봇 수, 최고 콤보, 최고 WPM, 총 타자수 기록" },
];

const RankingLobbyScreen = ({ onBack, onStart }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const canStart = selectedLanguage !== null;

  return (
    <div
      className="min-h-screen px-6 py-20"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="relative max-w-[600px] mx-auto text-center">
        {/* 뒤로가기 버튼 */}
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
          🏆 랭킹 모드
        </h1>
        <p className="text-sm mb-8" style={{ color: COLORS.textMuted }}>
          끝없이 강해지는 봇과의 무한 대결
        </p>

        {/* 규칙 박스 */}
        <div
          className="rounded-xl p-5 mb-7 text-left"
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          {RULES.map(({ icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 py-1.5 text-[13px] leading-relaxed"
              style={{ color: COLORS.textLight }}
            >
              <span className="text-xl min-w-[28px] text-center">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* 언어 선택 */}
        <div className="mb-8 text-left">
          <h2
            className="text-sm font-semibold tracking-wider mb-3"
            style={{ color: COLORS.textMuted }}
          >
            💻 언어 선택
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {LANGUAGES.map(({ key, icon, name }) => {
              const isSelected = selectedLanguage === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedLanguage(key)}
                  className="rounded-xl py-4 cursor-pointer transition-all duration-150"
                  style={{
                    background: isSelected ? COLORS.accent : COLORS.surface,
                    border: `2px solid ${isSelected ? COLORS.accent : COLORS.border}`,
                    color: isSelected ? COLORS.accentDark : COLORS.text,
                  }}
                >
                  <div className="text-2xl mb-1">{icon}</div>
                  <div className="text-sm font-semibold">{name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 시작 버튼 */}
        <button
          onClick={() => onStart(selectedLanguage)}
          disabled={!canStart}
          className="w-full py-3.5 rounded-lg text-base font-bold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:-translate-y-0.5 enabled:hover:brightness-110"
          style={{
            background: COLORS.accent,
            color: COLORS.accentDark,
            border: "none",
          }}
        >
          ⚔️ 도전 시작 →
        </button>
      </div>
    </div>
  );
};

export default RankingLobbyScreen;

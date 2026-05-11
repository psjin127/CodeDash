// CodeDash Battle - 모드 선택 화면
// 원본: codedash_battle_demo_7.html (645~673줄)
// 일반 모드 / 랭킹 모드 카드 2개 중 선택

import { COLORS } from "./battleColors";

const MODE_CARDS = [
  {
    mode: "NORMAL",
    icon: "🎮",
    title: "일반 모드",
    desc: ["언어와 봇 난이도, 코드 문제를", "직접 골라서 한 판 대결"],
  },
  {
    mode: "RANKING",
    icon: "🏆",
    title: "랭킹 모드",
    desc: ["끝없이 강해지는 봇과", "죽을 때까지 무한 도전"],
  },
];

const ModeSelectScreen = ({ onSelectMode }) => {
  // hover 시 보더/배경 색상 변경 (원본 CSS: .mode-card:hover)
  const handleHover = (e, isHover) => {
    e.currentTarget.style.borderColor = isHover ? COLORS.accent : COLORS.border;
    e.currentTarget.style.background = isHover ? "#2a2a2a" : COLORS.surface;
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-8"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="w-full max-w-[720px] text-center">
        <h1
          className="text-5xl md:text-6xl font-extrabold mb-2"
          style={{ color: COLORS.accent }}
        >
          ⚔️ CodeDash Battle
        </h1>
        <p className="text-base mb-12" style={{ color: COLORS.textMuted }}>
          1:1 코드 타이핑 대결
        </p>

        <div className="grid grid-cols-2 gap-5 max-w-[640px] mx-auto">
          {MODE_CARDS.map(({ mode, icon, title, desc }) => (
            <button
              key={mode}
              onClick={() => onSelectMode(mode)}
              onMouseEnter={(e) => handleHover(e, true)}
              onMouseLeave={(e) => handleHover(e, false)}
              className="rounded-2xl px-5 py-7 text-center cursor-pointer transition-all duration-200 hover:-translate-y-1"
              style={{
                background: COLORS.surface,
                border: `2px solid ${COLORS.border}`,
              }}
            >
              <div className="text-5xl mb-3">{icon}</div>
              <div className="text-xl font-bold mb-2" style={{ color: COLORS.accent }}>
                {title}
              </div>
              <div
                className="text-sm leading-relaxed mb-4"
                style={{ color: COLORS.textMuted }}
              >
                {desc[0]}
                <br />
                {desc[1]}
              </div>
              <div
                className="text-sm font-semibold tracking-wider"
                style={{ color: COLORS.accent }}
              >
                선택 →
              </div>
            </button>
          ))}
        </div>

        <p
          className="mt-8 text-xs leading-relaxed"
          style={{ color: COLORS.textDim }}
        >
          💡 콤보를 쌓아 디버프 게이지를 채우면 자동 발동됩니다
          <br />
          💚 25글자마다 HP +10 회복!
        </p>
      </div>
    </div>
  );
};

export default ModeSelectScreen;

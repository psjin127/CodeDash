// CodeDash Battle - 모드 선택 화면
// 원본: codedash_battle_demo_7.html (645~673줄)
// 일반 모드 / 랭킹 모드 카드 2개 중 선택

const MODE_CARDS = [
  {
    mode: "NORMAL",
    icon: "🎮",
    title: "일반 모드",
    sub: "한 판 대결",
  },
  {
    mode: "RANKING",
    icon: "🏆",
    title: "랭킹 모드",
    sub: "추천",
  },
];

const ModeSelectScreen = ({ onSelectMode }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 pb-8 pt-24 text-slate-900">
      <div className="w-full max-w-[560px] text-center">
        <h1 className="mb-2 text-5xl font-extrabold text-amber-500 md:text-6xl">
          ⚔️ CodeDash Battle
        </h1>
        <p className="mb-12 text-base text-slate-600">
          1:1 코드 타이핑 대결
        </p>

        <div className="space-y-3">
          {MODE_CARDS.map(({ mode, icon, title, sub }) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSelectMode(mode)}
              className="flex w-full items-center justify-between rounded-2xl border-2 border-slate-200 bg-white px-6 py-6 text-left transition-all hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <span className="text-slate-400">●</span>
                <span className="text-2xl">{icon}</span>
                <span className="text-lg font-bold text-slate-900">
                  {title}
                </span>
              </div>
              <span className="text-sm text-slate-500">{sub}</span>
            </button>
          ))}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-slate-500">
          💡 콤보를 쌓아 디버프 게이지를 채우면 자동 발동됩니다
          <br />
          💚 25글자마다 HP +10 회복!
        </p>
      </div>
    </div>
  );
};

export default ModeSelectScreen;

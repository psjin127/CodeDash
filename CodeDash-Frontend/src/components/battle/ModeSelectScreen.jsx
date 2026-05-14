const MODE_CARDS = [
  {
    mode: "NORMAL",
    icon: "⚔️",
    title: "일반 모드",
    sub: "한 판 대결",
    desc: "언어, 봇 난이도, 코드 길이를 선택하고 봇과 1:1 코드 타이핑 대결을 진행합니다.",
    badge: "Practice Battle",
  },
  {
    mode: "RANKING",
    icon: "🏆",
    title: "랭킹 모드",
    sub: "연속 도전",
    desc: "HP가 0이 될 때까지 봇을 연속으로 상대하며 최고 기록에 도전합니다.",
    badge: "Challenge",
  },
];

const ModeSelectScreen = ({ onSelectMode }) => {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-100 blur-3xl" />
        <div className="absolute -bottom-24 left-16 h-72 w-72 rounded-full bg-indigo-100 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
              Mini Game Mode
            </p>

            <h1 className="text-5xl font-black tracking-tight text-slate-950 md:text-6xl">
              코딩 대결로
              <span className="block text-blue-600">타자 실력을 올리다</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              일반 연습과 달리 HP, 콤보, 디버프 요소를 통해 게임처럼
              몰입하며 코드 타자 속도와 정확도를 함께 향상시킬 수 있습니다.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                실시간 대결
              </span>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                콤보 시스템
              </span>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                랭킹 도전
              </span>
            </div>
          </div>

          <div className="rotate-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
            </div>

            <pre className="overflow-hidden whitespace-pre-wrap font-mono text-sm leading-7 text-slate-700">
{`function battle(player, bot) {
  const combo = player.speed + player.accuracy;

  if (combo >= bot.defense) {
    return "Victory!";
  }

  return "Retry";
}`}
            </pre>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Select Mode
          </p>

          <h2 className="mt-2 text-3xl font-black text-slate-900">
            플레이할 모드를 선택하세요
          </h2>

          <p className="mt-3 text-slate-500">
            가볍게 한 판을 즐기거나, 연속 전투로 최고 기록에 도전할 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {MODE_CARDS.map(({ mode, icon, title, sub, desc, badge }) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSelectMode(mode)}
              className="group rounded-3xl border border-slate-200 bg-white p-7 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl transition group-hover:bg-blue-600 group-hover:text-white">
                  {icon}
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-500">
                  {badge}
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-900">{title}</h3>

              <p className="mt-1 text-sm font-bold text-blue-600">{sub}</p>

              <p className="mt-4 leading-7 text-slate-500">{desc}</p>

              <div className="mt-6 inline-flex items-center rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition group-hover:bg-blue-700">
                시작하기 →
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 rounded-3xl border border-blue-100 bg-blue-50 p-6">
          <h3 className="text-lg font-black text-slate-900">미니게임 규칙</h3>

          <div className="mt-4 grid gap-3 text-sm font-semibold text-slate-600 md:grid-cols-2">
            <p>• 일반 모드는 한 판 대결로 진행됩니다.</p>
            <p>• 랭킹 모드는 쓰러질 때까지 연속으로 진행됩니다.</p>
            <p>• 코드를 정확히 입력하면 상대 HP를 감소시킵니다.</p>
            <p>• 콤보를 쌓으면 디버프 게이지가 차오릅니다.</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ModeSelectScreen;
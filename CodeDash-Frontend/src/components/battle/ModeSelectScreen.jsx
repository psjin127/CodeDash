const MODE_CARDS = [
  {
    mode: "NORMAL",
    icon: "⚔️",
    title: "일반 모드",
    sub: "실력을 쌓는 1:1 대결",
    desc: "봇과 함께하는 단판 승부로 타이핑 감각을 조율하세요.",
    features: ["난이도 조절 가능", "언어별 연습", "부담 없는 단판"],
    accent: "blue",
    bgText: "PRACTICE",
  },
  {
    mode: "RANKING",
    icon: "🏆",
    title: "랭킹 모드",
    sub: "한계에 도전하는 생존전",
    desc: "쓰러질 때까지 멈추지 않는 연속 전투에 참전하세요.",
    features: ["무한 웨이브 방식", "글로벌 랭킹 반영", "실시간 티어 상승"],
    accent: "indigo",
    bgText: "RANKING",
  },
];

const ModeSelectScreen = ({ onSelectMode }) => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-white font-sans text-slate-900">
      
      {/* 1. 상단 중앙 타이틀 영역 (플로팅 스타일) */}
      <header className="absolute left-1/2 top-10 z-30 -translate-x-1/2 text-center w-full">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-1 text-xs font-black uppercase tracking-[0.2em] text-blue-600 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
          Battle Arena
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-slate-900 md:text-5xl">
          플레이 모드 <span className="text-blue-600">선택</span>
        </h1>
      </header>

      {/* 2. 메인 콘텐츠: 좌우 분할 스테이지 레이아웃 */}
      <div className="flex h-screen w-full flex-col lg:flex-row">
        {MODE_CARDS.map(({ mode, icon, title, sub, desc, features, accent, bgText }) => (
          <button
            key={mode}
            onClick={() => onSelectMode(mode)}
            className={`group relative flex flex-1 flex-col items-center justify-center overflow-hidden border-slate-100 transition-all duration-700 ease-in-out lg:border-r last:border-r-0 hover:flex-[1.5]
              ${accent === 'blue' ? 'bg-white' : 'bg-slate-50'}
            `}
          >
            {/* 배경 거대 워터마크 (꽉 차 보이는 효과) */}
            <div className="pointer-events-none absolute -bottom-10 flex w-full justify-center select-none opacity-[0.03] transition-all duration-700 group-hover:opacity-[0.08] group-hover:scale-110">
              <span className="text-[18rem] font-black italic">{bgText}</span>
            </div>

            {/* 카드 내부 콘텐츠 */}
            <div className="relative z-10 flex flex-col items-center px-10 text-center">
              {/* 아이콘 박스 (떠 있는 효과) */}
              <div className={`mb-8 flex h-32 w-32 items-center justify-center rounded-[2.5rem] text-6xl shadow-2xl transition-all duration-500 group-hover:-translate-y-4 group-hover:rotate-6
                ${accent === 'blue' ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-indigo-600 text-white shadow-indigo-200'}
              `}>
                {icon}
              </div>

              <h2 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
                {title}
              </h2>
              <p className={`mt-3 text-lg font-bold ${accent === 'blue' ? 'text-blue-600' : 'text-indigo-600'}`}>
                {sub}
              </p>
              
              <p className="mt-6 max-w-xs text-base font-medium leading-relaxed text-slate-500">
                {desc}
              </p>

              {/* 하이라이트 특징 (불렛 포인트) */}
              <div className="mt-8 flex flex-col gap-2">
                {features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/50 px-4 py-1.5 text-xs font-bold text-slate-600 backdrop-blur-sm">
                    <span className={`h-1.5 w-1.5 rounded-full ${accent === 'blue' ? 'bg-blue-500' : 'bg-indigo-500'}`}></span>
                    {feat}
                  </div>
                ))}
              </div>

              {/* 시작 버튼 (호버 시 확장) */}
              <div className={`mt-12 overflow-hidden rounded-full px-10 py-4 text-lg font-black text-white transition-all duration-300 group-hover:px-16
                ${accent === 'blue' ? 'bg-blue-600' : 'bg-indigo-600'}
              `}>
                진입하기 →
              </div>
            </div>

            {/* 하단 그림자/빛 효과 */}
            <div className={`absolute -bottom-24 h-64 w-64 rounded-full blur-[100px] transition-all duration-700 opacity-20 group-hover:opacity-40
              ${accent === 'blue' ? 'bg-blue-400' : 'bg-indigo-400'}
            `}></div>
          </button>
        ))}
      </div>

      {/* 3. 최하단: 슬라이딩 규칙 바 (Information Bar) */}
      <footer className="absolute bottom-0 left-0 z-30 w-full border-t border-slate-200 bg-white/90 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-sm font-bold text-slate-500">
          <div className="flex items-center gap-6">
            <span className="text-slate-900"># 배틀 가이드</span>
            <span className="hidden md:inline">🔥 콤보 달성 시 디버프 자동 발동</span>
            <span className="hidden md:inline">❤️ 정확한 입력으로 HP 회복 가능</span>
            <span className="hidden md:inline">⚔️ 봇의 등급에 따라 패턴 변화</span>
          </div>
          <div className="flex items-center gap-2 text-blue-600">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse"></span>
            전투 준비 완료
          </div>
        </div>
      </footer>

      {/* 배경 장식 요소: 플로팅 서클 (양쪽 끝을 채움) */}
      <div className="pointer-events-none absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-blue-50 bg-transparent shadow-[inset_0_0_40px_rgba(59,130,246,0.05)] opacity-50"></div>
      <div className="pointer-events-none absolute -right-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-indigo-50 bg-transparent shadow-[inset_0_0_40px_rgba(79,70,229,0.05)] opacity-50"></div>
    </main>
  );
};

export default ModeSelectScreen;
const TimerDisplay = ({ seconds }) => {
  const formatTime = () => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        Time
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold text-slate-800">
          {formatTime()}
        </span>
        <span className="text-xs text-slate-400">min</span>
      </div>
    </div>
  );
};

export default TimerDisplay;
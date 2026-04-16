const SpeedDisplay = ({ wpm }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        Speed
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold text-slate-800">
          {wpm}
        </span>
        <span className="text-xs text-slate-400">WPM</span>
      </div>
    </div>
  );
};

export default SpeedDisplay;
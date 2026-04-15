const TimerDisplay = ({ seconds }) => {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">시간</p>
      <p className="mt-1 text-2xl font-bold">{seconds}s</p>
    </div>
  );
};

export default TimerDisplay;
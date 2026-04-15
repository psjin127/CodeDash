const SpeedDisplay = ({ wpm }) => {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">타자 속도</p>
      <p className="mt-1 text-2xl font-bold">{wpm}</p>
    </div>
  );
};

export default SpeedDisplay;
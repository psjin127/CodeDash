const AccuracyDisplay = ({ accuracy }) => {
  // 👉 안전하게 숫자로 변환
  const safeAccuracy = Number(accuracy) || 0;

  const getColor = () => {
    if (safeAccuracy >= 90) return "text-green-500";
    if (safeAccuracy >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        Accuracy
      </div>

      <div className="flex items-end justify-between">
        <span
          className={`text-2xl font-bold ${getColor()} transition-colors duration-300`}
        >
          {safeAccuracy.toFixed(2)}
        </span>

        <span className="text-xs text-slate-400">%</span>
      </div>
    </div>
  );
};

export default AccuracyDisplay;
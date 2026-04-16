const ProgressBar = ({ progress, completedLines = 0, totalLines = 0 }) => {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
        Progress
      </span>

      <div className="mt-4">
        <div className="mb-2 flex items-end justify-between">
          <span className="text-3xl font-bold">
            {Math.round(progress)}
            <span className="ml-1 text-lg font-medium text-slate-400">%</span>
          </span>
          <span className="text-xs font-bold text-blue-700">
            {completedLines} / {totalLines} Lines
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-blue-700"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
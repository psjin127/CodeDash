const ResultSummaryCard = ({ record }) => {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">WPM</p>
        <p className="mt-2 text-3xl font-bold">{record.typing_speed}</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">정확도</p>
        <p className="mt-2 text-3xl font-bold">{record.accuracy}%</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">총 입력 수</p>
        <p className="mt-2 text-3xl font-bold">{record.total_chars ?? 0}</p>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">오타 수</p>
        <p className="mt-2 text-3xl font-bold">{record.mistake_count ?? 0}</p>
      </div>
    </div>
  );
};

export default ResultSummaryCard;
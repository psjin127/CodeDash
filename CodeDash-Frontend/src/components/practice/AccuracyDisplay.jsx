const AccuracyDisplay = ({ accuracy }) => {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">정확도</p>
      <p className="mt-1 text-2xl font-bold">{accuracy}%</p>
    </div>
  );
};

export default AccuracyDisplay;
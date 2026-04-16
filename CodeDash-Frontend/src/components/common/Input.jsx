const Input = ({ label, error, ...props }) => {
  return (
    <label className="flex w-full flex-col gap-2">
      {label && (
        <span className="text-sm font-semibold text-slate-700">{label}</span>
      )}

      <input
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        {...props}
      />

      {error && <span className="text-sm text-rose-500">{error}</span>}
    </label>
  );
};

export default Input;
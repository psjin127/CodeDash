const Input = ({ label, ...props }) => {
  return (
    <label className="flex w-full flex-col gap-2">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <input
        className="rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-500"
        {...props}
      />
    </label>
  );
};

export default Input;
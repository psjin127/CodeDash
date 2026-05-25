const Wordmark = ({ className = "" }) => (
  <span
    aria-label="CodeDash"
    className={`inline-flex items-center ${className}`.trim()}
  >
    <span className="text-slate-900">Code</span>
    <span
      aria-hidden="true"
      className="mx-[0.3em] inline-flex items-center"
    >
      <span className="block h-[0.14em] w-[0.8em] rounded-full bg-blue-600" />
      <span className="ml-[0.06em] block h-[0.32em] w-[0.32em] rounded-full bg-orange-500" />
    </span>
    <span className="text-blue-600">Dash</span>
  </span>
);

export default Wordmark;

import { Link } from "react-router-dom";

const PracticeTextCard = ({ text }) => {
  return (
    <Link
      to={`/practice/${text.id}`}
      className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">{text.title}</h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {text.difficulty}
        </span>
      </div>
      <p className="mt-3 text-sm text-slate-500">{text.language}</p>
    </Link>
  );
};

export default PracticeTextCard;
import { useEffect, useState } from "react";
import { getRankings } from "../../api/battleApi";

const LANGUAGE_LABELS = {
  C: "C 언어",
  Python: "Python",
  Java: "Java",
};

const RankingsModal = ({ isOpen, onClose, language }) => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    setLoading(true);
    setError(null);

    getRankings(language)
      .then((data) => {
        if (!cancelled) setRankings(data);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("등수표 로드 실패:", err);
          setError("등수표를 불러오지 못했습니다.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, language]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const langLabel = LANGUAGE_LABELS[language] || language || "전체";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-8 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
              Ranking Board
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">
              {langLabel} 등수표 TOP 10
            </h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">
              현재 저장된 랭킹 기록을 기준으로 표시합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-lg font-black text-slate-500 transition hover:bg-slate-50"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <StateBox icon="⏳" title="등수표를 불러오는 중..." />
        ) : error ? (
          <StateBox icon="⚠️" title={error} sub="잠시 후 다시 시도해주세요." />
        ) : rankings.length === 0 ? (
          <StateBox
            icon="🏆"
            title="아직 기록이 없어요"
            sub="첫 번째 도전자가 되어보세요!"
          />
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-black uppercase tracking-widest text-slate-400">
                  <th className="px-5 py-4">순위</th>
                  <th className="px-5 py-4">닉네임</th>
                  <th className="px-5 py-4">처치</th>
                  <th className="px-5 py-4">콤보</th>
                  <th className="px-5 py-4">WPM</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((ranking, index) => (
                  <tr
                    key={ranking.id || `${ranking.nickname}-${index}`}
                    className="border-t border-slate-100 text-sm font-bold text-slate-700"
                  >
                    <td className="px-5 py-4">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-950">
                      {ranking.nickname}
                    </td>
                    <td className="px-5 py-4">{ranking.botsKilled}</td>
                    <td className="px-5 py-4">×{ranking.peakCombo}</td>
                    <td className="px-5 py-4">{ranking.peakWpm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-4 text-sm font-black text-white shadow-sm transition hover:bg-blue-700"
        >
          닫기
        </button>
      </section>
    </div>
  );
};

const StateBox = ({ icon, title, sub }) => (
  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
    <div className="text-4xl">{icon}</div>
    <p className="mt-4 text-lg font-black text-slate-950">{title}</p>
    {sub && <p className="mt-2 text-sm font-semibold text-slate-500">{sub}</p>}
  </div>
);

export default RankingsModal;
// CodeDash Battle - 등수표 미리보기 모달
// 랭킹 모드 로비에서 "🏆 랭킹 확인" 클릭 시 표시. 선택한 언어의 TOP 10.
// 데이터: localStorage (loadRankings) → language 필터 → 이미 정렬된 상태
// 단계 5-3에서 백엔드 마이그레이션 시 fetch로 교체 예정.

import { useEffect, useState } from "react";
import { getRankings } from "../../api/battleApi";

// 언어 코드 → 표시 라벨 (RankingLobbyScreen LANGUAGES와 동기)
const LANGUAGE_LABELS = {
  C: "C 언어",
  Python: "Python",
  Java: "Java",
};

const RankingsModal = ({ isOpen, onClose, language }) => {
  // 단계 5-3: 모달 열릴 때 + language 변경 시 백엔드 API로 fetch
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // cancelled 플래그로 빠른 열고닫기/언어 변경 시 race condition 방지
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

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // 배경 스크롤 막기 (모달 열려있을 때만)
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const langLabel = LANGUAGE_LABELS[language] || language;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rankings-modal-title"
    >
      <div
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* X 버튼 (우상단) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          ✕
        </button>

        {/* 제목 */}
        <h2
          id="rankings-modal-title"
          className="mb-1 pr-12 text-2xl font-extrabold text-slate-900"
        >
          🏆 {langLabel} 등수표 TOP 10
        </h2>
        <p className="mb-6 text-xs text-slate-500">
          로컬 저장 · 단계 5-3에서 백엔드 마이그레이션 예정
        </p>

        {/* loading / error / 빈 상태 / 테이블 4분기 (단계 5-3 백엔드 fetch) */}
        {loading ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center text-slate-500">
            <div className="mb-3 text-3xl">⏳</div>
            <p className="text-sm">등수표를 불러오는 중...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-dashed border-red-200 bg-red-50 px-6 py-16 text-center text-red-600">
            <div className="mb-3 text-3xl">⚠️</div>
            <p className="text-sm font-semibold">{error}</p>
            <p className="mt-1 text-xs text-red-500">잠시 후 다시 시도해주세요</p>
          </div>
        ) : rankings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <div className="mb-3 text-5xl">🪶</div>
            <p className="text-base font-semibold text-slate-700">
              아직 기록이 없어요
            </p>
            <p className="mt-1 text-sm text-slate-500">
              첫 번째 도전자가 되어보세요!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 text-left">순위</th>
                  <th className="px-4 py-3 text-left">닉네임</th>
                  <th className="px-4 py-3 text-right">처치</th>
                  <th className="px-4 py-3 text-right">콤보</th>
                  <th className="px-4 py-3 text-right">WPM</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((r, idx) => (
                  <tr
                    key={r.id}
                    className="border-t border-slate-100 transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-bold text-amber-500">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {r.nickname}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {r.botsKilled}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      ×{r.peakCombo}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {r.peakWpm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 닫기 버튼 (하단) */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 hover:shadow-md"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default RankingsModal;

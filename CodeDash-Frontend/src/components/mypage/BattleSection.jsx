// CodeDash Battle - 마이페이지 배틀 섹션 (단계 5-4)
// 본인 배틀 통계 + 언어별 랭킹 위치 + 최근 도전 기록 표시
// 데이터: 백엔드 API 3개 (getMyBattleStats, getMyBattleRankings, getMyRecentBattles)

import { useEffect, useState } from "react";
import {
  getMyBattleStats,
  getMyBattleRankings,
  getMyRecentBattles,
} from "../../api/battleApi";

// 언어별 시각 메타 (사용자 명시 색상)
const LANGUAGE_META = {
  C:      { label: "C 언어", borderColor: "#378ADD", dotClass: "bg-blue-500" },
  Python: { label: "Python", borderColor: "#1D9E75", dotClass: "bg-emerald-500" },
  Java:   { label: "Java",   borderColor: "#D85A30", dotClass: "bg-orange-500" },
};

const formatRelativeTime = (createdAt) => {
  if (!createdAt) return "-";
  const then = new Date(createdAt).getTime();
  if (Number.isNaN(then)) return "-";
  const diff = Math.max(0, Date.now() - then);
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);
  if (sec < 30) return "방금 전";
  if (min < 60) return `${min}분 전`;
  if (hour < 24) return `${hour}시간 전`;
  if (day < 7) return `${day}일 전`;
  return new Date(createdAt).toLocaleDateString("ko-KR");
};

const BattleSection = () => {
  const [stats, setStats] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [recents, setRecents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      getMyBattleStats(),
      getMyBattleRankings(),
      getMyRecentBattles(5),
    ])
      .then(([s, r, rec]) => {
        if (cancelled) return;
        setStats(s);
        setRankings(r);
        setRecents(rec);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("배틀 섹션 로드 실패:", err);
        setError("배틀 기록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isEmpty = !loading && !error && stats && stats.totalChallenges === 0;

  return (
    <section className="mt-8">
      {/* 제목 + 부제 */}
      <div className="mb-5">
        <h3 className="text-3xl font-black">⚔️ 배틀 게임 기록</h3>
        <p className="mt-1 text-sm text-slate-500">
          CodeDash Battle 통계와 나의 랭킹 위치
        </p>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center text-slate-500">
          <div className="mb-3 text-3xl">⏳</div>
          <p className="text-sm">배틀 기록을 불러오는 중...</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-dashed border-red-200 bg-red-50 px-6 py-16 text-center text-red-600">
          <div className="mb-3 text-3xl">⚠️</div>
          <p className="text-sm font-semibold">{error}</p>
          <p className="mt-1 text-xs text-red-500">잠시 후 다시 시도해주세요</p>
        </div>
      ) : isEmpty ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center">
          <div className="mb-3 text-5xl">🎮</div>
          <p className="text-base font-semibold text-slate-700">
            아직 배틀 도전 기록이 없어요
          </p>
          <p className="mt-1 text-sm text-slate-500">
            헤더 미니게임에서 첫 도전을 해보세요!
          </p>
        </div>
      ) : (
        <>
          {/* 섹션 1: 통계 카드 4개 */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="총 도전 횟수" value={`${stats.totalChallenges}회`} />
            <StatCard
              label="최고 처치 봇"
              value={`${stats.maxBotsDefeated} 봇`}
              valueClass="text-amber-500"
            />
            <StatCard label="최고 콤보" value={`×${stats.maxCombo}`} />
            <StatCard
              label="최고 WPM"
              value={`${stats.maxWpm} wpm`}
              valueClass="text-blue-600"
            />
          </div>

          {/* 섹션 2: 나의 랭킹 위치 */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-base font-bold text-slate-900">
                🏆 나의 랭킹 위치
              </h4>
              <span className="text-xs text-slate-500">전체 사용자 기준</span>
            </div>
            <div className="space-y-2">
              {rankings.map((r) => (
                <RankingRow key={r.language} ranking={r} />
              ))}
            </div>
          </div>

          {/* 섹션 3: 최근 도전 기록 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="mb-4 text-base font-bold text-slate-900">
              최근 도전 기록
            </h4>
            {recents.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                아직 도전 기록이 없습니다.
              </p>
            ) : (
              <div className="space-y-1">
                {recents.map((r) => (
                  <RecentRow key={r.id} record={r} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

// ----- 보조 컴포넌트 -----

const StatCard = ({ label, value, valueClass = "text-slate-900" }) => (
  <div className="rounded-lg bg-slate-50 p-4">
    <p className="text-sm text-slate-500">{label}</p>
    <p className={`mt-1 text-2xl font-medium ${valueClass}`}>{value}</p>
  </div>
);

const RankingRow = ({ ranking }) => {
  const meta = LANGUAGE_META[ranking.language] || {
    label: ranking.language,
    borderColor: "#cbd5e1",
    dotClass: "bg-slate-400",
  };
  const hasRecord = ranking.myRank != null;
  const isTop3 = hasRecord && ranking.myRank <= 3;

  return (
    <div
      className="flex items-center justify-between rounded-md bg-slate-50 px-4 py-3"
      style={{ borderLeft: `4px solid ${meta.borderColor}` }}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
            !hasRecord
              ? "bg-slate-200 text-slate-400"
              : isTop3
              ? "bg-amber-100 text-amber-600"
              : "bg-slate-200 text-slate-600"
          }`}
        >
          {hasRecord ? ranking.myRank : "—"}
        </div>
        <div>
          <p
            className={`text-sm font-medium ${
              hasRecord ? "text-slate-900" : "text-slate-500"
            }`}
          >
            {meta.label}
          </p>
          <p className="text-xs text-slate-500">
            {hasRecord
              ? ranking.percentile != null
                ? `상위 ${ranking.percentile}%`
                : "—"
              : "도전해보세요"}
          </p>
        </div>
      </div>
      <div className="text-right">
        {hasRecord ? (
          <>
            <p className="text-sm font-medium text-slate-900">
              {ranking.bestBotsDefeated} 봇 처치
            </p>
            <p className="text-xs text-slate-500">
              WPM {ranking.bestWpm} · ×{ranking.bestCombo}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-400">참가 없음</p>
        )}
      </div>
    </div>
  );
};

const RecentRow = ({ record }) => {
  const meta = LANGUAGE_META[record.language] || {
    label: record.language,
    dotClass: "bg-slate-400",
  };
  return (
    <div className="flex items-center justify-between rounded-md px-3 py-2.5 transition-colors hover:bg-slate-50">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
        <span className="text-sm font-medium text-slate-900">{meta.label}</span>
        <span className="text-xs text-slate-500">
          {formatRelativeTime(record.createdAt)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500">
          {record.botsDefeated}봇 | WPM {record.peakWpm}
        </span>
        {record.isPersonalBest && (
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
            최고 기록
          </span>
        )}
      </div>
    </div>
  );
};

export default BattleSection;

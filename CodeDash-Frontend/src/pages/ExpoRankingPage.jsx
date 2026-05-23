import { useEffect, useState } from "react";
import Header from "../components/common/Header";
import { getIntegratedRankings } from "../api/battleApi";

const formatWpm = (value) => {
  const number = Number(value || 0);
  return String(Math.round(number)).padStart(3, "0");
};

const formatUpdatedTime = (value) => {
  if (!value) return "불러오는 중";

  return value.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const getRankBadgeClass = (rank) =>
  rank <= 3
    ? "bg-blue-600 text-white"
    : "bg-blue-50 text-blue-600";

const getRowClass = (rank) =>
  [
    "h-[clamp(3.25rem,5.8vh,4.75rem)] border-t border-slate-100 text-xl font-bold text-slate-700",
    rank <= 3 ? "bg-blue-50/50" : "bg-white",
  ].join(" ");

const ExpoRankingPage = () => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchRankings = async () => {
    setLoading(true);

    try {
      const data = await getIntegratedRankings(10);
      setRankings(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("통합 랭킹 조회 실패:", error);
      setRankings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();

    const timer = setInterval(fetchRankings, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <Header />

      <main className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1600px] flex-col px-6 py-6">
        <section className="mb-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="text-base font-black uppercase tracking-[0.25em] text-blue-600">
                CodeDash Expo Ranking
              </p>
              <h1 className="mt-2 text-5xl font-black tracking-tight text-slate-950 xl:text-6xl">
                통합 랭킹 TOP 10
              </h1>
              <p className="mt-2 max-w-4xl text-xl font-semibold leading-8 text-slate-500">
                모든 언어의 랭킹 모드 기록을 통합해 실시간으로 표시합니다.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4 text-right">
              <p className="text-sm font-black uppercase tracking-widest text-slate-400">
                Last Updated
              </p>
              <p className="mt-2 text-xl font-black text-slate-700">
                {formatUpdatedTime(lastUpdated)}
              </p>
            </div>
          </div>
        </section>

        <section className="flex min-h-0 flex-1 flex-col rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-black uppercase tracking-[0.25em] text-blue-600">
                Ranking Board
              </p>
              <h2 className="mt-1 text-4xl font-black text-slate-950">
                실시간 순위표
              </h2>
            </div>

            {loading && rankings.length > 0 && (
              <span className="rounded-full bg-blue-50 px-5 py-3 text-base font-black text-blue-600">
                Updating
              </span>
            )}
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-slate-200">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1120px] border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr className="text-base font-black uppercase tracking-widest text-slate-400">
                    <th className="px-5 py-3">순위</th>
                    <th className="px-5 py-3">닉네임</th>
                    <th className="px-5 py-3 text-center">언어</th>
                    <th className="px-5 py-3 text-center">처치</th>
                    <th className="px-5 py-3 text-center">콤보</th>
                    <th className="px-5 py-3 text-center">WPM</th>
                  </tr>
                </thead>

                <tbody>
                  {loading && rankings.length === 0 ? (
                    <tr className="border-t border-slate-100">
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center text-2xl font-black text-slate-700"
                      >
                        통합 랭킹을 불러오는 중입니다...
                      </td>
                    </tr>
                  ) : rankings.length === 0 ? (
                    <tr className="border-t border-slate-100">
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center text-2xl font-black text-slate-700"
                      >
                        아직 등록된 랭킹 기록이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    rankings.map((item, index) => {
                      const rank = index + 1;

                      return (
                        <tr
                          key={item.id ?? `${item.nickname}-${index}`}
                          className={getRowClass(rank)}
                        >
                          <td className="px-5 py-2">
                            <span
                              className={[
                                "inline-flex h-12 w-12 items-center justify-center rounded-full text-2xl font-black",
                                getRankBadgeClass(rank),
                              ].join(" ")}
                            >
                              {rank}
                            </span>
                          </td>
                          <td className="max-w-[360px] truncate px-5 py-2 text-3xl font-black text-slate-950">
                            {item.nickname || "Unknown"}
                          </td>
                          <td className="px-5 py-2 text-center text-2xl">
                            {item.language || "-"}
                          </td>
                          <td className="px-5 py-2 text-center text-3xl font-black text-slate-950">
                            {item.bots_killed ?? item.botsKilled ?? 0}
                          </td>
                          <td className="px-5 py-2 text-center text-3xl font-black text-blue-600">
                            x{item.peak_combo ?? item.peakCombo ?? 0}
                          </td>
                          <td className="px-5 py-2 text-center font-mono text-4xl font-black text-slate-950">
                            {formatWpm(item.peak_wpm ?? item.peakWpm)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ExpoRankingPage;

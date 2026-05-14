import { useEffect, useState } from "react";
import { createRanking, getRankings } from "../../api/battleApi";
import { getLastNickname, setLastNickname } from "../../utils/rankingStorage";
import { calculateAccuracy, formatBattleDuration } from "./battleHelpers";

const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{1,6}$/;

const RankingResultScreen = ({
  rankingSession,
  language,
  onRetry,
  onBackToModeSelect,
}) => {
  const [totalSec] = useState(() =>
    Math.floor((Date.now() - rankingSession.sessionStart) / 1000)
  );

  const accuracy = calculateAccuracy(
    rankingSession.totalCorrect,
    rankingSession.totalKeystrokes
  );

  const [nickname, setNickname] = useState(() => getLastNickname());
  const [registered, setRegistered] = useState(false);
  const [rankings, setRankings] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [registeredId, setRegisteredId] = useState(null);
  const [error, setError] = useState("");

  const isValid = NICKNAME_REGEX.test(nickname);

  useEffect(() => {
    getRankings()
      .then(setRankings)
      .catch((err) => console.error("등수표 로드 실패:", err));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (registered || submitting) return;

    if (!isValid) {
      setError("닉네임은 한글/영문/숫자 1~6자입니다.");
      return;
    }

    setSubmitting(true);

    try {
      const entry = {
        nickname,
        language,
        botsKilled: rankingSession.botsKilled,
        peakCombo: rankingSession.peakCombo,
        peakWpm: rankingSession.peakWpm,
        totalKeystrokes: rankingSession.totalKeystrokes,
        accuracy,
        duration: totalSec,
      };

      const created = await createRanking(entry);
      const updated = await getRankings();

      setLastNickname(nickname);
      setRankings(updated);
      setRegistered(true);
      setRegisteredId(created.id);
      setError("");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || "랭킹 등록에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-blue-50 text-5xl">
            🏆
          </div>

          <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-blue-600">
            Ranking Result
          </p>

          <h1 className="mt-3 text-5xl font-black tracking-tight text-slate-950">
            도전 종료
          </h1>

          <p className="mt-4 text-lg font-semibold text-slate-500">
            ⏱ {formatBattleDuration(totalSec)} · {language}
          </p>

          <div className="mt-8 rounded-[2rem] bg-blue-50 p-8">
            <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
              처치한 봇
            </p>
            <p className="mt-2 text-7xl font-black text-blue-600">
              {rankingSession.botsKilled}
            </p>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
          <StatCell label="최고 콤보" value={`×${rankingSession.peakCombo}`} />
          <StatCell label="최고 WPM" value={rankingSession.peakWpm} />
          <StatCell label="총 타자 수" value={rankingSession.totalKeystrokes} />
          <StatCell label="정확도" value={`${accuracy}%`} />
          <StatCell label="진행 시간" value={formatBattleDuration(totalSec)} />
        </section>

        <section className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
              Register
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">
              등수표에 등록
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:flex-row">
            <input
              value={nickname}
              disabled={registered || submitting}
              onChange={(event) => {
                setNickname(event.target.value);
                if (error) setError("");
              }}
              placeholder="닉네임 (1~6자)"
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={registered || submitting}
              className="rounded-2xl bg-blue-600 px-6 py-4 text-sm font-black text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {registered ? "등록 완료 ✓" : submitting ? "등록 중..." : "등록"}
            </button>
          </form>

          {error ? (
            <p className="mt-3 text-sm font-bold text-red-500">{error}</p>
          ) : (
            <p className="mt-3 text-sm font-semibold text-slate-400">
              한글 / 영문 / 숫자 1~6자
            </p>
          )}
        </section>

        <section className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
                Ranking Board
              </p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">
                통합 등수표 TOP 10
              </h2>
            </div>
          </div>

          {rankings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-lg font-black text-slate-700">
                아직 등록된 기록이 없습니다.
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-400">
                첫 등록자가 되어보세요!
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <table className="w-full border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-black uppercase tracking-widest text-slate-400">
                    <th className="px-5 py-4">순위</th>
                    <th className="px-5 py-4">닉네임</th>
                    <th className="px-5 py-4">언어</th>
                    <th className="px-5 py-4">처치</th>
                    <th className="px-5 py-4">콤보</th>
                    <th className="px-5 py-4">WPM</th>
                  </tr>
                </thead>

                <tbody>
                  {rankings.map((ranking, index) => {
                    const isMe = ranking.id === registeredId;

                    return (
                      <tr
                        key={ranking.id || `${ranking.nickname}-${index}`}
                        className={[
                          "border-t border-slate-100 text-sm font-bold",
                          isMe ? "bg-blue-50 text-blue-700" : "text-slate-700",
                        ].join(" ")}
                      >
                        <td className="px-5 py-4">{index + 1}</td>
                        <td className="px-5 py-4 font-black">{ranking.nickname}</td>
                        <td className="px-5 py-4">{ranking.language}</td>
                        <td className="px-5 py-4">{ranking.botsKilled}</td>
                        <td className="px-5 py-4">×{ranking.peakCombo}</td>
                        <td className="px-5 py-4">{ranking.peakWpm}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-2xl bg-blue-600 px-6 py-4 text-base font-black text-white shadow-sm transition hover:bg-blue-700"
          >
            ⚔️ 다시 도전
          </button>

          <button
            type="button"
            onClick={onBackToModeSelect}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-black text-slate-600 transition hover:bg-slate-50"
          >
            ← 모드 선택으로
          </button>
        </div>
      </div>
    </main>
  );
};

const StatCell = ({ label, value }) => (
  <div className="rounded-[2rem] border border-slate-200 bg-white p-5 text-center shadow-sm">
    <p className="text-xs font-black uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <p className="mt-3 text-2xl font-black text-slate-950">{value}</p>
  </div>
);

export default RankingResultScreen;
const AchievementSection = ({
  achievements,
  loading,
  error,
  onClaim,
  claimingId,
}) => {
  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
          Achievement
        </p>
        <h3 className="mt-2 text-2xl font-black text-slate-950">업적</h3>
        <p className="mt-2 text-sm font-semibold text-slate-500">
          장기 목표를 달성하고 추가 포인트를 획득하세요.
        </p>
      </div>

      {loading ? (
        <EmptyState text="업적을 불러오는 중입니다..." />
      ) : error ? (
        <ErrorState text={error} />
      ) : achievements.length === 0 ? (
        <EmptyState text="표시할 업적이 없습니다." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {achievements.map((item) => {
            const canClaim = item.completed && !item.reward_claimed && item.id;
            const isClaiming = claimingId === item.id;

            return (
              <article
                key={item.achievement_id}
                className={[
                  "rounded-3xl border p-5 transition",
                  item.completed
                    ? "border-blue-200 bg-blue-50/50"
                    : "border-slate-200 bg-slate-50",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="text-base font-black text-slate-950">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-black text-blue-600">
                    +{item.reward_points}P
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span
                    className={[
                      "rounded-full px-3 py-1 text-xs font-black",
                      item.reward_claimed
                        ? "bg-slate-100 text-slate-400"
                        : item.completed
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-500",
                    ].join(" ")}
                  >
                    {item.reward_claimed
                      ? "수령 완료"
                      : item.completed
                      ? "달성 완료"
                      : "미달성"}
                  </span>

                  <button
                    type="button"
                    disabled={!canClaim || isClaiming}
                    onClick={() => onClaim(item.id)}
                    className="rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    {isClaiming ? "처리 중..." : "보상 받기"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

const EmptyState = ({ text }) => (
  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
    <p className="text-sm font-bold text-slate-500">{text}</p>
  </div>
);

const ErrorState = ({ text }) => (
  <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
    <p className="text-sm font-bold text-red-500">{text}</p>
  </div>
);

export default AchievementSection;
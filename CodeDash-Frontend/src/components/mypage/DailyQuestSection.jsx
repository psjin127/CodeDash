const getQuestStatus = (quest) => {
  if (quest.reward_claimed) {
    return {
      label: "수령 완료",
      className: "bg-slate-100 text-slate-400",
      disabled: true,
    };
  }

  if (quest.completed) {
    return {
      label: "보상 받기",
      className: "bg-blue-600 text-white hover:bg-blue-700",
      disabled: false,
    };
  }

  return {
    label: "진행 중",
    className: "bg-slate-100 text-slate-400",
    disabled: true,
  };
};

const DailyQuestSection = ({
  quests,
  loading,
  error,
  onClaim,
  claimingQuestId,
}) => {
  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
            Daily Quest
          </p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">
            오늘의 일일퀘스트
          </h3>
          <p className="mt-2 text-sm font-semibold text-slate-500">
            매일 랜덤으로 배정되는 3개의 미션을 완료하고 포인트를 획득하세요.
          </p>
        </div>

     
      </div>

      {loading ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-sm font-bold text-slate-500">
            오늘의 퀘스트를 불러오는 중입니다...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
          <p className="text-sm font-bold text-red-500">{error}</p>
        </div>
      ) : quests.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-sm font-bold text-slate-500">
            오늘 배정된 퀘스트가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {quests.map((quest) => {
            const progress = Number(quest.progress || 0);
            const target = Number(quest.target_value || 1);
            const percent = Math.min(
              100,
              Math.round((progress / target) * 100)
            );
            const status = getQuestStatus(quest);
            const isClaiming = claimingQuestId === quest.id;

            return (
              <article
                key={quest.id}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/40"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-slate-950">
                        {quest.title}
                      </h4>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-blue-600">
                        +{quest.reward_points}P
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-500">
                      {quest.description}
                    </p>

                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between text-xs font-black text-slate-400">
                        <span>진행률</span>
                        <span>
                          {progress} / {target}
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-white">
                        <div
                          className={[
                            "h-full rounded-full transition-all",
                            quest.completed ? "bg-blue-600" : "bg-slate-300",
                          ].join(" ")}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={status.disabled || isClaiming}
                    onClick={() => onClaim(quest.id)}
                    className={[
                      "shrink-0 rounded-2xl px-5 py-3 text-sm font-black shadow-sm transition disabled:cursor-not-allowed",
                      status.className,
                    ].join(" ")}
                  >
                    {isClaiming ? "처리 중..." : status.label}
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

export default DailyQuestSection;
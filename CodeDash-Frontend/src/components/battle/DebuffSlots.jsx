import { DEBUFFS } from "./data/battleConstants";

const SLOT_ORDER = ["FOG", "FREEZE", "STRIKE", "SHIELD"];

const DebuffSlots = ({ ready }) => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-blue-600">
            Debuff Skill
          </p>
          <h3 className="mt-1 text-xl font-black text-slate-900">
            자동 디버프 슬롯
          </h3>
        </div>

        <div
          className={[
            "rounded-full px-4 py-2 text-sm font-black",
            ready
              ? "bg-purple-100 text-purple-700"
              : "bg-slate-100 text-slate-500",
          ].join(" ")}
        >
          {ready ? "발동 준비 완료" : "콤보 게이지 충전 중"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {SLOT_ORDER.map((id, index) => {
          const debuff = DEBUFFS[id];

          return (
            <div
              key={id}
              className={[
                "flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all",
                ready
                  ? "border-purple-200 bg-purple-50"
                  : "border-slate-200 bg-slate-50",
              ].join(" ")}
            >
              <div
                className={[
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl",
                  ready ? "bg-white" : "bg-white",
                ].join(" ")}
              >
                {debuff.icon}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-black text-slate-900">
                    {debuff.name}
                  </p>
                  <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-black text-slate-400">
                    F{index + 1}
                  </span>
                </div>

                <p className="mt-1 truncate text-xs font-semibold text-slate-500">
                  {debuff.description || "전투 중 자동 발동됩니다."}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DebuffSlots;
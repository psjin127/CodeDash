// CodeDash Battle - 디버프 슬롯 UI (F1~F4)
// 원본: codedash_battle_demo_7.html (.debuff-slots 502~533, 슬롯 마크업 838~858)
// 단계 3-D-1에서 신설.
// 자동 발동 모델이라 슬롯은 visual cue (사람 게이지 100% 시 ready 강조).
// 실제 디버프 발동 로직은 3-D-2에서 BattleScreen에 추가됨.

import { COLORS } from "./battleColors";
import { DEBUFFS } from "./data/battleConstants";

// F1~F4 매핑 순서 (원본 HOTKEY_TO_DEBUFF와 동일)
const SLOT_ORDER = ["FOG", "FREEZE", "STRIKE", "SHIELD"];

const DebuffSlots = ({ ready }) => {
  return (
    <div
      className="flex flex-col items-center gap-2 px-4 py-3.5"
      style={{
        background: COLORS.gameBg,
        borderTop: `1px solid ${COLORS.gameBorder}`,
      }}
    >
      <div className="flex gap-3">
        {SLOT_ORDER.map((id) => {
          const d = DEBUFFS[id];
          return (
            <div
              key={id}
              className="rounded-lg text-center"
              style={{
                background: ready ? "#78350f" : COLORS.gameSurface, // amber-900 readyglow / slate-800
                border: `2px solid ${ready ? COLORS.accent : "transparent"}`,
                padding: "10px 14px",
                minWidth: 80,
                opacity: ready ? 1 : 0.5,
                transition: "all 0.2s",
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 4 }}>{d.icon}</div>
              <div
                style={{
                  fontSize: 10,
                  color: ready ? COLORS.accent : COLORS.gameTextMuted,
                  letterSpacing: "0.04em",
                  fontWeight: ready ? 600 : 400,
                }}
              >
                {d.name}
              </div>
            </div>
          );
        })}
      </div>
      <div
        className="tracking-[0.05em]"
        style={{ fontSize: 10, color: COLORS.gameTextDim }}
      >
        {ready
          ? "디버프 발동 준비 완료!"
          : "콤보를 쌓아 디버프 게이지를 채우면 자동 발동됩니다"}
      </div>
    </div>
  );
};

export default DebuffSlots;

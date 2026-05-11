// CodeDash Battle - SHIELD 활성 표시 뱃지 (패널 우측 상단, 카운트다운)
// 원본: codedash_battle_demo_7.html (.shield-active 626~631, 표시 로직 2604~2616)
// 단계 3-D-3에서 신설.
// 자체 100ms interval로 카운트다운 (소수 1자리, 매 100ms 갱신).

import { useEffect, useState } from "react";
import { COLORS } from "./battleColors";

const ShieldBadge = ({ debuffEndsAt }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  const remainSec = Math.max(0, (debuffEndsAt - now) / 1000);

  return (
    <div
      style={{
        position: "absolute",
        top: 8,
        right: 12,
        background: COLORS.accent,
        color: COLORS.accentDark,
        fontSize: 11,
        padding: "3px 10px",
        borderRadius: 4,
        fontWeight: 700,
        zIndex: 5,
        pointerEvents: "none",
      }}
    >
      🛡️ SHIELD {remainSec.toFixed(1)}s
    </div>
  );
};

export default ShieldBadge;

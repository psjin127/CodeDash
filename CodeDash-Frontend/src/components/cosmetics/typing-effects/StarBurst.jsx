// CodeDash 꾸미기 - 타이핑 효과 "Star Burst"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 한 점에서 여러 방향으로 파티클이 폭발한다.

import { useEffect, useState } from "react";

const PARTICLES = [
  { color: "#FCD34D", dx: -16, dy: -16 }, // tl
  { color: "#F472B6", dx: 16, dy: -16 }, // tr
  { color: "#60A5FA", dx: -16, dy: 16 }, // bl
  { color: "#34D399", dx: 16, dy: 16 }, // br
  { color: "#FFFFFF", dx: 0, dy: -20 }, // t
  { color: "#FBBF24", dx: 0, dy: 20 }, // b
];

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const StarBurst = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 600);
    return () => clearTimeout(timer);
  }, [triggerId]);

  if (!visible) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: position?.x ?? 0, top: position?.y ?? 0 }}
    >
      {PARTICLES.map((p, i) => (
        <span key={i}>
          <style>{`
            @keyframes sb-p${i} {
              0%   { transform: translate(0,0) scale(1);   opacity: 1; }
              100% { transform: translate(${p.dx}px, ${p.dy}px) scale(0.2); opacity: 0; }
            }
          `}</style>
          <span
            style={{
              position: "absolute",
              width: 4,
              height: 4,
              borderRadius: "9999px",
              background: p.color,
              animation: `sb-p${i} 0.5s ease-out forwards`,
            }}
          />
        </span>
      ))}
    </span>
  );
};

export default StarBurst;

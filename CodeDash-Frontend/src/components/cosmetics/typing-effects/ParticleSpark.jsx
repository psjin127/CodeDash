// CodeDash 꾸미기 - 타이핑 효과 "Particle Spark"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 4색 불꽃 점이 위로 솟으며 사라진다.

import { useEffect, useState } from "react";

const SPARKS = [
  { color: "#FCD34D", delay: 0 },
  { color: "#F472B6", delay: 0.15 },
  { color: "#60A5FA", delay: 0.3 },
  { color: "#34D399", delay: 0.45 },
];

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ParticleSpark = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(timer);
  }, [triggerId]);

  if (!visible) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: position?.x ?? 0, top: position?.y ?? 0 }}
    >
      <style>{`
        @keyframes ps-spark-up {
          0%   { transform: translateY(0) scale(1);   opacity: 1; }
          100% { transform: translateY(-18px) scale(0.3); opacity: 0; }
        }
      `}</style>

      {SPARKS.map((s, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: (i - 1.5) * 5,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: s.color,
            animation: `ps-spark-up 0.7s ease-out ${s.delay}s forwards`,
          }}
        />
      ))}
    </span>
  );
};

export default ParticleSpark;

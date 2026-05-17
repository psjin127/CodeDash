// CodeDash 꾸미기 - 타이핑 효과 "Mecha Vibe"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 짧은 진동 + 작은 스파크 3개 동시 발생.

import { useEffect, useState } from "react";

const SPARKS = [
  { color: "#FBBF24", dx: -6, delay: 0 },
  { color: "#F87171", dx: 0, delay: 0.06 },
  { color: "#60A5FA", dx: 6, delay: 0.03 },
];

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const MechaVibe = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 800);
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
        @keyframes mv-shake {
          0%   { transform: translate(0, 0); }
          25%  { transform: translate(-1.5px, 1.5px); }
          50%  { transform: translate(1.5px, -1.5px); }
          75%  { transform: translate(-1.5px, -1.5px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes mv-spark-up {
          0%   { transform: translateY(0) scale(1);   opacity: 1; }
          100% { transform: translateY(-16px) scale(0.3); opacity: 0; }
        }
      `}</style>

      <span
        style={{
          position: "absolute",
          display: "block",
          width: 10,
          height: 10,
          animation: "mv-shake 0.12s linear 4",
        }}
      >
        {SPARKS.map((s, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: s.dx,
              width: 3,
              height: 3,
              borderRadius: "9999px",
              background: s.color,
              animation: `mv-spark-up 0.7s ease-out ${s.delay}s forwards`,
            }}
          />
        ))}
      </span>
    </span>
  );
};

export default MechaVibe;

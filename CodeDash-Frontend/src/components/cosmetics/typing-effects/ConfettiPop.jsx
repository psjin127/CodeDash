// CodeDash 꾸미기 - 타이핑 효과 "Confetti Pop"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 커서에서 색종이 조각이 회전하며 흩날린다.

import { useEffect, useState } from "react";

const CONFETTI = [
  { color: "#F472B6", w: 4, h: 6, dx: -10, dur: 1.3, delay: 0 },
  { color: "#FCD34D", w: 5, h: 7, dx: -4, dur: 1.5, delay: 0.05 },
  { color: "#60A5FA", w: 4, h: 6, dx: 2, dur: 1.2, delay: 0.1 },
  { color: "#34D399", w: 5, h: 7, dx: 8, dur: 1.45, delay: 0.08 },
  { color: "#F472B6", w: 4, h: 6, dx: 13, dur: 1.35, delay: 0.02 },
];

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ConfettiPop = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1600);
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
        @keyframes cp-fall {
          0%   { transform: translateY(-4px) rotate(0deg);   opacity: 1; }
          100% { transform: translateY(22px) rotate(360deg); opacity: 0; }
        }
      `}</style>

      {CONFETTI.map((c, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: c.dx,
            width: c.w,
            height: c.h,
            background: c.color,
            borderRadius: 1,
            animation: `cp-fall ${c.dur}s ease-in ${c.delay}s forwards`,
          }}
        />
      ))}
    </span>
  );
};

export default ConfettiPop;

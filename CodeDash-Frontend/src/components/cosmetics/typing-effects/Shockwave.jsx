// CodeDash 꾸미기 - 타이핑 효과 "Shockwave"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 충격파 링이 사방으로 확산하며 사라진다.

import { useEffect, useState } from "react";

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const Shockwave = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 700);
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
        @keyframes sw-ring {
          0%   { transform: translate(-50%, -50%) scale(0.4); opacity: 1; border-width: 3px; }
          100% { transform: translate(-50%, -50%) scale(2);   opacity: 0; border-width: 0.5px; }
        }
      `}</style>

      <span
        style={{
          position: "absolute",
          width: 20,
          height: 20,
          borderRadius: "9999px",
          border: "3px solid rgba(244, 114, 182, 0.7)",
          boxSizing: "border-box",
          animation: "sw-ring 0.6s ease-out forwards",
        }}
      />
    </span>
  );
};

export default Shockwave;

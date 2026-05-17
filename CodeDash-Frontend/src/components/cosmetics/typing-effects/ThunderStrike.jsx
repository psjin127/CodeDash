// CodeDash 꾸미기 - 타이핑 효과 "Thunder Strike"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 친 글자 자리에 번개가 내리꽂히며 짧게 번쩍인다.

import { useEffect, useState } from "react";

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ThunderStrike = ({ triggerId, position }) => {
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
      <style>{`
        @keyframes tk-flash {
          0%   { background-color: rgba(31,41,55,0); }
          25%  { background-color: rgba(55,65,81,0.85); }
          60%  { background-color: rgba(31,41,55,0.25); }
          100% { background-color: rgba(31,41,55,0); }
        }
        @keyframes tk-jag {
          0%, 100% { opacity: 0; }
          10%, 30% { opacity: 1; }
          60%      { opacity: 0.3; }
        }
      `}</style>

      <span
        style={{
          position: "absolute",
          left: -20,
          top: -24,
          width: 40,
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 6,
          animation: "tk-flash 0.5s ease-out forwards",
        }}
      >
        <svg
          width="14"
          height="32"
          viewBox="0 0 14 32"
          style={{ animation: "tk-jag 0.5s linear forwards" }}
        >
          <polygon
            points="8,0 0,18 5,18 3,32 14,12 8,12 11,0"
            fill="#FDE047"
            style={{ filter: "drop-shadow(0 0 4px #FDE047)" }}
          />
        </svg>
      </span>
    </span>
  );
};

export default ThunderStrike;

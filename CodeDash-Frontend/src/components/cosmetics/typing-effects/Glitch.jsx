// CodeDash 꾸미기 - 타이핑 효과 "Glitch"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 빨강/파랑 채널이 분리되는 RGB 디지털 노이즈.

import { useEffect, useState } from "react";

const baseGlyph = {
  position: "absolute",
  fontFamily: "monospace",
  fontSize: 14,
  fontWeight: 800,
  left: 0,
  top: 0,
};

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const Glitch = ({ triggerId, position }) => {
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
        @keyframes gl-rgb-r {
          0%,100% { transform: translate(-1px, 1px); }
          50%     { transform: translate(1px, -1px); }
        }
        @keyframes gl-rgb-b {
          0%,100% { transform: translate(1px, -1px); }
          50%     { transform: translate(-1px, 1px); }
        }
      `}</style>

      <span
        style={{
          ...baseGlyph,
          color: "#F87171",
          mixBlendMode: "screen",
          animation: "gl-rgb-r 0.2s steps(2) infinite",
        }}
      >
        Hi
      </span>
      <span
        style={{
          ...baseGlyph,
          color: "#60A5FA",
          mixBlendMode: "screen",
          animation: "gl-rgb-b 0.18s steps(2) infinite",
        }}
      >
        Hi
      </span>
    </span>
  );
};

export default Glitch;

// CodeDash 꾸미기 - 타이핑 효과 "Star Burst"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 재구성: 기존엔 4px 6개라 폭발인지 알 수 없었음 →
//   ① 중심 폭발 섬광 펑 → ② 12갈래로 멀리·크게 흩어지는 발광 파티클 →
//   ③ 그 사이를 채우는 2차 스파크. "칠 때마다 폭죽이 터진다" 가 확실히 보이게.

import { useEffect, useState } from "react";

const LIFETIME_MS = 620;

const PALETTE = ["#FCD34D", "#F472B6", "#60A5FA", "#34D399", "#FFFFFF", "#A78BFA"];

// 1차: 12갈래 메인 파편 — 멀리(거리 ~38), 발광.
const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const dist = 34 + (i % 3) * 5;
  return {
    dx: Math.cos(a) * dist,
    dy: Math.sin(a) * dist,
    color: PALETTE[i % PALETTE.length],
    size: 5 + (i % 2) * 2,
  };
});

// 2차: 8갈래 짧은 스파크 — 1차 사이를 메워 밀도/폭발감 ↑.
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = ((i + 0.5) / 8) * Math.PI * 2;
  const dist = 18;
  return {
    dx: Math.cos(a) * dist,
    dy: Math.sin(a) * dist,
    color: PALETTE[(i + 2) % PALETTE.length],
  };
});

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const StarBurst = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), LIFETIME_MS);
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
        @keyframes sb-flash {
          0%   { transform: translate(-50%,-50%) scale(0.2); opacity: 1; }
          35%  { transform: translate(-50%,-50%) scale(1.7); opacity: 0.95; }
          100% { transform: translate(-50%,-50%) scale(0.3); opacity: 0; }
        }
        @keyframes sb-fly {
          0%   { transform: translate(-50%,-50%) scale(1.1); opacity: 1; }
          70%  { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--sb-x)),
                                      calc(-50% + var(--sb-y))) scale(0.25);
                 opacity: 0; }
        }
      `}</style>

      {/* 중심 폭발 섬광 */}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 24,
          height: 24,
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, #ffffff 0%, #FCD34D 45%, rgba(252,211,77,0) 72%)",
          animation: `sb-flash 0.42s ease-out forwards`,
        }}
      />

      {/* 1차 메인 파편 12갈래 */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: p.size,
            height: p.size,
            borderRadius: "9999px",
            background: p.color,
            boxShadow: `0 0 5px ${p.color}`,
            "--sb-x": `${p.dx}px`,
            "--sb-y": `${p.dy}px`,
            animation: `sb-fly 0.55s cubic-bezier(0.12,0.7,0.3,1) forwards`,
          }}
        />
      ))}

      {/* 2차 스파크 8갈래 */}
      {SPARKS.map((s, i) => (
        <span
          key={`s${i}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: s.color,
            "--sb-x": `${s.dx}px`,
            "--sb-y": `${s.dy}px`,
            animation: `sb-fly 0.45s ease-out 0.03s forwards`,
          }}
        />
      ))}
    </span>
  );
};

export default StarBurst;

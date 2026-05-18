// CodeDash 꾸미기 - 타이핑 효과 "Shockwave"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 재구성: 기존엔 20px 얇은 링 하나라 거의 안 보였음 →
//   ① 중심 섬광 펑 → ② 두꺼운 충격파 링 3겹이 시차로 크게 확산 →
//   ③ 사방으로 튀는 파편. "충격파가 친 자리에서 퍼진다" 가 확실히 보이게.

import { useEffect, useState } from "react";

const LIFETIME_MS = 700;

// 링 3겹: 시작 지름 / 확산 배율 / 색 / 시차(s) / 시작 테두리 두께(px).
const RINGS = [
  { size: 18, scale: 4.0, color: "rgba(244,114,182,0.85)", delay: 0, bw: 4 },
  { size: 15, scale: 3.4, color: "rgba(96,165,250,0.8)", delay: 0.07, bw: 3 },
  { size: 12, scale: 2.8, color: "rgba(255,255,255,0.85)", delay: 0.14, bw: 3 },
];

// 사방 8방향으로 튀는 파편(거리 px).
const SHARDS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  const d = 26;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d };
});

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const Shockwave = ({ triggerId, position }) => {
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
        @keyframes sw-core {
          0%   { transform: translate(-50%,-50%) scale(0.2); opacity: 1; }
          40%  { transform: translate(-50%,-50%) scale(1.5); opacity: 0.9; }
          100% { transform: translate(-50%,-50%) scale(0.4); opacity: 0; }
        }
        @keyframes sw-ring {
          0%   { transform: translate(-50%,-50%) scale(0.3);
                 opacity: 1; }
          70%  { opacity: 0.55; }
          100% { transform: translate(-50%,-50%) scale(var(--sw-scale));
                 opacity: 0; border-width: 0.5px; }
        }
        @keyframes sw-shard {
          0%   { transform: translate(-50%,-50%) scale(1); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--sw-x)),
                                      calc(-50% + var(--sw-y))) scale(0.2);
                 opacity: 0; }
        }
      `}</style>

      {/* 중심 섬광 */}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 20,
          height: 20,
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, #ffffff 0%, rgba(244,114,182,0.7) 55%, rgba(244,114,182,0) 75%)",
          animation: `sw-core 0.4s ease-out forwards`,
        }}
      />

      {/* 충격파 링 3겹 */}
      {RINGS.map((r, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: r.size,
            height: r.size,
            borderRadius: "9999px",
            border: `${r.bw}px solid ${r.color}`,
            boxSizing: "border-box",
            "--sw-scale": r.scale,
            animation: `sw-ring 0.62s cubic-bezier(0.15,0.7,0.3,1) ${r.delay}s forwards`,
          }}
        />
      ))}

      {/* 튀는 파편 */}
      {SHARDS.map((s, i) => (
        <span
          key={`s${i}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: "#FBCFE8",
            "--sw-x": `${s.dx}px`,
            "--sw-y": `${s.dy}px`,
            animation: `sw-shard 0.5s ease-out 0.04s forwards`,
          }}
        />
      ))}
    </span>
  );
};

export default Shockwave;

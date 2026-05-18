// CodeDash 꾸미기 - 타이핑 효과 "Thunder Strike"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 재구성: 번개 둘레의 네모 제거 + 번개를 조금 줄임 + 번개 끝(tip)을
//   글자 중심에 정확히 정렬 → 임팩트 섬광/스파크가 "번개가 떨어진 그 자리"
//   한 곳에만 모이게(다른 위치에서 번쩍이거나 파티클이 흩어지지 않게).

import { useEffect, useState } from "react";

const LIFETIME_MS = 600;

// 번개 폴리곤 좌표계(viewBox 0 0 24 46). 가장 낮은 꼭짓점(=tip)이
// x=12(=폭의 절반) → translate(-50%,-100%) 시 tip 이 글자 중심에 정확히 닿음.
const BOLT_VIEW = { w: 24, h: 46 };
const BOLT_POINTS = "14,0 4,26 11,26 12,46 20,20 13,20 18,0";
// 실제 렌더 크기(좀 더 작게). viewBox 비율 유지 → tip 은 여전히 중앙.
const BOLT_RENDER_W = 19;
const BOLT_RENDER_H = (BOLT_RENDER_W * BOLT_VIEW.h) / BOLT_VIEW.w; // ≈ 36.4

// 떨어진 지점에서만 짧게 튀는 스파크 — 작은 반경으로 사방 동일하게.
const SPARKS = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  const d = 8;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d };
});

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ThunderStrike = ({ triggerId, position }) => {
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
        @keyframes tk-strike {
          0%   { clip-path: inset(0 0 100% 0); opacity: 0; }
          12%  { clip-path: inset(0 0 0 0);   opacity: 1; }
          28%  { opacity: 0.35; }
          44%  { opacity: 1; }
          70%  { opacity: 0.8; }
          100% { opacity: 0; }
        }
        @keyframes tk-impact {
          0%   { transform: translate(-50%,-50%) scale(0.2); opacity: 0.95; }
          45%  { transform: translate(-50%,-50%) scale(1.4); opacity: 0.75; }
          100% { transform: translate(-50%,-50%) scale(0.5); opacity: 0; }
        }
        @keyframes tk-spark {
          0%   { transform: translate(-50%,-50%); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tk-x)),
                                      calc(-50% + var(--tk-y))) scale(0.2);
                 opacity: 0; }
        }
      `}</style>

      {/* 위에서 내리꽂히는 번개 — tip 이 글자 중심(0,0)에 정확히 닿음 */}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: BOLT_RENDER_W,
          height: BOLT_RENDER_H,
          transform: "translate(-50%, -100%)",
          animation: `tk-strike ${LIFETIME_MS}ms steps(8, end) forwards`,
        }}
      >
        <svg
          width={BOLT_RENDER_W}
          height={BOLT_RENDER_H}
          viewBox={`0 0 ${BOLT_VIEW.w} ${BOLT_VIEW.h}`}
          style={{ display: "block", filter: "drop-shadow(0 0 4px #FDE047)" }}
        >
          <polygon
            points={BOLT_POINTS}
            fill="#FDE047"
            stroke="#FFFDE7"
            strokeWidth="0.8"
          />
        </svg>
      </span>

      {/* 원형 임팩트 섬광 — 번개가 떨어진 그 지점에만 (네모 아님) */}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 26,
          height: 26,
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, #FFFDE7 0%, rgba(253,224,71,0.75) 45%, rgba(253,224,71,0) 72%)",
          filter: "blur(1px)",
          animation: `tk-impact 0.4s ease-out 0.06s forwards`,
        }}
      />

      {/* 떨어진 지점에서만 짧게 튀는 스파크 */}
      {SPARKS.map((s, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: "#FDE047",
            boxShadow: "0 0 3px #FDE047",
            "--tk-x": `${s.dx}px`,
            "--tk-y": `${s.dy}px`,
            animation: `tk-spark 0.36s ease-out 0.08s forwards`,
          }}
        />
      ))}
    </span>
  );
};

export default ThunderStrike;

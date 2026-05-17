// CodeDash 꾸미기 - 테마 "Bubble Stream"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 짙은 회청 배경에 시안 거품이 떠오르며 좌우로 흔들린다.
//
// 참고: spec의 bs-up translateY 0→-200%(요소 기준)는 패널을 가로지르지 못해,
//       시각상 떠오르도록 px 이동(-360px)으로 구현.

// 거품 10개 — 모듈 스코프 상수(리렌더 시 위치 흔들림 방지)
const BUBBLES = Array.from({ length: 10 }, (_, i) => {
  const size = 5 + ((i * 7) % 8); // 5~12px
  return {
    size,
    left: 4 + ((i * 9.7) % 92), // %
    up: 6 + ((i * 1.3) % 4), // 6~10s
    sway: 4 + ((i * 0.7) % 2), // 4~6s
    delay: (i * 0.9) % 6,
  };
});

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const BubbleStream = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes bs-up {
          0%   { transform: translateY(0);      opacity: 0; }
          15%  { opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translateY(-360px); opacity: 0; }
        }
        @keyframes bs-sway {
          0%   { margin-left: -6px; }
          100% { margin-left: 6px; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: "#1A1E23" }}
      >
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              bottom: -16,
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              borderRadius: "9999px",
              background: "hsla(183, 94%, 76%, 0.3)",
              boxShadow:
                "inset 0 0 4px rgba(255,255,255,0.7), 0 0 6px hsla(183,94%,76%,0.4)",
              animation: `bs-up ${b.up}s linear ${b.delay}s infinite, bs-sway ${b.sway}s ease-in-out ${b.delay}s infinite alternate`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default BubbleStream;

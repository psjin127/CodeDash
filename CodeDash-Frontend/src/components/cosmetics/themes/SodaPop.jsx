// CodeDash 꾸미기 - 테마 "Soda Pop"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 탄산 그라데이션 위로 투명 구체가 회전하며 부풀어 떠오른다.

// 구체 15개 — 모듈 스코프 상수
const SPHERES = Array.from({ length: 15 }, (_, i) => ({
  size: 16 + ((i * 5) % 13), // 16~28px
  left: 3 + ((i * 6.4) % 92), // %
  dur: 4 + ((i * 1.1) % 6), // 4~10s
  delay: (i * 0.6) % 6,
}));

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const SodaPop = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes sp-rise {
          0%   { transform: scale(0) translateY(0) rotate(70deg);      opacity: 0; }
          15%  { opacity: 0.9; }
          85%  { opacity: 0.9; }
          100% { transform: scale(1.3) translateY(-120px) rotate(360deg); opacity: 0; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, #04FAFD, #119DFF, #030423)",
        }}
      >
        {SPHERES.map((s, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              bottom: 8,
              left: `${s.left}%`,
              width: s.size,
              height: s.size,
              borderRadius: "9999px",
              border: "1.5px solid rgba(255,255,255,0.7)",
              animation: `sp-rise ${s.dur}s ease-in ${s.delay}s infinite`,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: "18%",
                right: "18%",
                width: 4,
                height: 4,
                borderRadius: "9999px",
                background: "rgba(255,255,255,0.95)",
              }}
            />
          </span>
        ))}
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default SodaPop;

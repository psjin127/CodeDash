// CodeDash 꾸미기 - 테마 "Aurora Dots"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 검정 배경 위 5색 conic-gradient를 SVG turbulence 노이즈로 마스킹 → 점멸 컬러 도트.

// SVG feTurbulence 노이즈 (data URI, 외부 리소스 아님)
const NOISE_URI =
  "data:image/svg+xml;utf8," +
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>" +
  "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/>" +
  "<feColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 1 1 0 0'/></filter>" +
  "<rect width='220' height='220' filter='url(%23n)'/></svg>";

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const AuroraDots = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ad-mask {
          0%   { -webkit-mask-position: 0 0;       mask-position: 0 0; }
          100% { -webkit-mask-position: 220px 220px; mask-position: 220px 220px; }
        }
        @keyframes ad-hue {
          0%   { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: "#0F0F10" }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "conic-gradient(from 0deg, #FAFAFA, #EEC32D, #EC4B4B, #709AB9, #4DFFBF, #FAFAFA)",
            WebkitMaskImage: `url("${NOISE_URI}")`,
            maskImage: `url("${NOISE_URI}")`,
            WebkitMaskSize: "220px 220px",
            maskSize: "220px 220px",
            WebkitMaskRepeat: "repeat",
            maskRepeat: "repeat",
            animation: "ad-mask 8s linear infinite, ad-hue 12s linear infinite",
            opacity: 0.85,
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default AuroraDots;

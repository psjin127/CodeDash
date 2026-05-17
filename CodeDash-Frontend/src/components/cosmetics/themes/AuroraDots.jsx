// CodeDash 꾸미기 - 테마 "Aurora Dots"
// 원본 CodePen 디자인 재현: 검정 배경 위 5색 conic-gradient를
// 2겹 마스크로 잘라 깜빡이는 컬러 점 격자를 만든다.
//   (a) radial-gradient 점 1개를 20px 타일로 반복 → 원형 점 격자
//   (b) self-generated 노이즈(외부 리소스 아님, data-URI feTurbulence)
//   mask-composite: intersect → 두 마스크가 겹치는 곳만 표시
// flicker 애니메이션은 (b) 노이즈 레이어의 위치만 가로로 흘려
// 색은 고정한 채 점들이 깜빡이게 한다(원본과 동일, hue-rotate 없음).

// SVG feTurbulence 노이즈 (256x256, data URI — 외부/네트워크 의존성 없음).
// RGB는 0으로 두고 알파만 노이즈로 만든다(CSS mask alpha 모드).
// alpha = clamp(2*R - 0.6) → 대비가 큰 ~50% 커버리지의 점멸 마스크.
const NOISE_URI =
  "data:image/svg+xml;utf8," +
  "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>" +
  "<filter id='n' x='0' y='0' width='100%' height='100%'>" +
  "<feTurbulence type='fractalNoise' baseFrequency='0.02' numOctaves='2' seed='11' stitchTiles='stitch'/>" +
  "<feColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2 0 0 0 -0.6'/>" +
  "</filter>" +
  "<rect width='256' height='256' filter='url(%23n)'/></svg>";

// 점 격자 한 칸: 중심 흰 점(반경 2px)이 2.5px에서 투명으로 → 20px 타일 반복.
const DOT_MASK =
  "radial-gradient(circle at 50% 50%, #fff 2px, transparent 2.5px)";

// 마스크 2겹: [점 격자, 노이즈]. 콤마로 레이어 구분.
const MASK_IMAGE = `${DOT_MASK}, url("${NOISE_URI}")`;
const MASK_SIZE = "20px 20px, 256px 256px";
const MASK_REPEAT = "repeat, repeat";
// 시작 위치 — 점 격자는 중앙 고정, 노이즈는 256px(키프레임에서 0으로 흘림).
const MASK_POSITION = "50% 50%, 256px 50%";

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const AuroraDots = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ad-flicker {
          to {
            -webkit-mask-position: 50% 50%, 0 50%;
                    mask-position: 50% 50%, 0 50%;
          }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "hsl(0 0% 6%)" }}
      >
        <div
          className="absolute inset-0"
          style={{
            // 원본 conic-gradient: 180deg 시작 / 중심 (50% 70%) / 5색 정지점.
            background:
              "conic-gradient(from 180deg at 50% 70%," +
              " hsla(0,0%,98%,1) 0deg," +
              " #eec32d 72deg," +
              " #ec4b4b 144deg," +
              " #709ab9 216deg," +
              " #4dffbf 288deg," +
              " hsla(0,0%,98%,1) 1turn)",

            WebkitMaskImage: MASK_IMAGE,
            maskImage: MASK_IMAGE,
            WebkitMaskSize: MASK_SIZE,
            maskSize: MASK_SIZE,
            WebkitMaskRepeat: MASK_REPEAT,
            maskRepeat: MASK_REPEAT,
            WebkitMaskPosition: MASK_POSITION,
            maskPosition: MASK_POSITION,
            // 두 마스크가 겹치는 곳만 표시(원본 mask-composite: intersect).
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",

            animation: "ad-flicker 20s linear infinite",
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default AuroraDots;

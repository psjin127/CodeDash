// CodeDash 꾸미기 - 테마 "Cyber Grid"
// 원본 CodePen 재현: perspective 3D 바닥/천장 plane 2겹에 굵은 네온 녹색 격자.
// 각 plane = [glow(블러 복제) → grid(선명) → fade(지평선 검정 그라데이션)] 3층.
// fade 가 격자 끝을 검정으로 흐려 가운데 지평선으로 빨려 들어가는 무한 깊이를 만든다.
// 격자는 cg-move 로 지평선 방향 무한 스크롤, 컨테이너는 아주 은은한 cg-rotate.
// 픽셀 수치는 원본 rem 값을 그대로 쓰지 않고 상점 카드 박스에 맞춰 축소했다.

const COLOR = "#00FF66"; // 원본 'green' 톤 유지
const CELL = 64; // 격자 셀 한 변(px) — 원본 --grid(10rem) 축소
const LINE = 3; // 네온 선 굵기(px) — 원본 4px 톤 유지

// 굵은 네온 라인 2겹(세로/가로)을 셀 간격으로 반복.
const GRID_BG =
  `repeating-linear-gradient(to right, ${COLOR} 0 ${LINE}px, transparent ${LINE}px ${CELL}px),` +
  `repeating-linear-gradient(to bottom, ${COLOR} 0 ${LINE}px, transparent ${LINE}px ${CELL}px)`;

// 지평선 페이드(원본 ::after). 바닥은 먼쪽(plane 위)이 검정, 천장은 그 반대.
const FADE_FLOOR =
  "linear-gradient(to bottom, #000 0%, #000 30%, rgba(0,0,0,0) 74%)";
const FADE_CEIL =
  "linear-gradient(to top, #000 0%, #000 30%, rgba(0,0,0,0) 74%)";

// 한 plane 안의 3개 레이어를 만든다. dir: 1=바닥, -1=천장.
const planeLayers = (fade, reverse) => (
  <>
    {/* glow: 격자 블러 복제 → screen 블렌드로 네온 번짐(원본 .glow) */}
    <div
      className="absolute inset-0"
      style={{
        backgroundImage: GRID_BG,
        filter: "blur(7px)",
        mixBlendMode: "screen",
        opacity: 0.9,
        animation: `cg-move 2.6s linear infinite${reverse ? " reverse" : ""}`,
      }}
    />
    {/* grid: 선명한 격자 */}
    <div
      className="absolute inset-0"
      style={{
        backgroundImage: GRID_BG,
        animation: `cg-move 2.6s linear infinite${reverse ? " reverse" : ""}`,
      }}
    />
    {/* fade: 지평선 검정 그라데이션 (격자 위에 덮어 끝을 흐림) */}
    <div
      className="absolute inset-0"
      style={{ backgroundImage: fade, zIndex: 1 }}
    />
  </>
);

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const CyberGrid = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes cg-move {
          from { background-position: 0 0, 0 0; }
          to   { background-position: 0 ${CELL}px, 0 ${CELL}px; }
        }
        @keyframes cg-rotate {
          0%, 100% { transform: scale(1.07) rotateZ(-0.8deg); }
          50%      { transform: scale(1.07) rotateZ(0.8deg); }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden"
        style={{
          background: "#000",
          perspective: "720px",
          perspectiveOrigin: "50% 50%",
          transformStyle: "preserve-3d",
        }}
      >
        {/* 은은한 회전 로터(scale 로 코너 검정 노출 방지) */}
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            animation: "cg-rotate 80s ease-in-out infinite",
          }}
        >
          {/* 바닥 plane: 아래에서 거의 눕혀 지평선으로 후퇴 */}
          <div
            className="absolute left-1/2"
            style={{
              bottom: 0,
              width: "300%",
              height: "170%",
              transformStyle: "preserve-3d",
              transformOrigin: "bottom center",
              transform: "translateX(-50%) rotateX(82deg)",
            }}
          >
            {planeLayers(FADE_FLOOR, false)}
          </div>

          {/* 천장 plane: 바닥의 거울상 */}
          <div
            className="absolute left-1/2"
            style={{
              top: 0,
              width: "300%",
              height: "170%",
              transformStyle: "preserve-3d",
              transformOrigin: "top center",
              transform: "translateX(-50%) rotateX(-82deg)",
            }}
          >
            {planeLayers(FADE_CEIL, true)}
          </div>
        </div>

        {/* 지평선 네온 헤이즈(수렴부 발광 보강) */}
        <div
          className="absolute inset-x-0"
          style={{
            top: "50%",
            height: 3,
            transform: "translateY(-50%)",
            background: COLOR,
            filter: "blur(12px)",
            opacity: 0.45,
            mixBlendMode: "screen",
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default CyberGrid;

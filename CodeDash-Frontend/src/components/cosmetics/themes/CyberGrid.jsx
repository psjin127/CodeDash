// CodeDash 꾸미기 - 테마 "Cyber Grid"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 검정 배경 + perspective 3D, 위/아래 평면에 녹색 네온 그리드, 가운데 발광선.

const GRID =
  "linear-gradient(#00FF66 1px, transparent 1px), " +
  "linear-gradient(90deg, #00FF66 1px, transparent 1px)";

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const CyberGrid = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes cg-scroll {
          0%   { background-position: 0 0, 0 0; }
          100% { background-position: 0 40px, 0 0; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col"
        style={{ backgroundColor: "#020203", perspective: "300px" }}
      >
        <div
          className="flex-1"
          style={{
            backgroundImage: GRID,
            backgroundSize: "40px 40px",
            transform: "rotateX(72deg)",
            transformOrigin: "bottom center",
            opacity: 0.55,
            animation: "cg-scroll 1.6s linear infinite",
          }}
        />

        <div
          style={{
            height: 2,
            background: "#00FF66",
            boxShadow:
              "0 0 12px 2px #00FF66, 0 0 32px 6px rgba(0,255,102,0.5)",
          }}
        />

        <div
          className="flex-1"
          style={{
            backgroundImage: GRID,
            backgroundSize: "40px 40px",
            transform: "rotateX(-72deg)",
            transformOrigin: "top center",
            opacity: 0.55,
            animation: "cg-scroll 1.6s linear infinite reverse",
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default CyberGrid;

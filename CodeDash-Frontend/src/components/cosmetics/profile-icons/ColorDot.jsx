// CodeDash 꾸미기 - 프로필 아이콘 "Color Dot"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 회색 배경 + 가운데 녹색 원 (흰 ring + 투명 녹색 ring).

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const ColorDot = ({ size = 90 }) => {
  const dot = Math.round(size * 0.55);

  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        backgroundColor: "#F3F4F6",
      }}
    >
      <div
        style={{
          width: dot,
          height: dot,
          borderRadius: "9999px",
          backgroundColor: "#10B981",
          boxShadow:
            "0 0 0 3px #FFFFFF, 0 0 0 6px rgba(16,185,129,0.35)",
        }}
      />
    </div>
  );
};

export default ColorDot;

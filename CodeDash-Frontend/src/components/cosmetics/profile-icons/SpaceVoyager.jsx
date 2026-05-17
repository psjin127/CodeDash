// CodeDash 꾸미기 - 프로필 아이콘 "Space Voyager"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 우주 배경 + 회전 궤도 링 2개 + 반짝이는 별 + 부유 로켓.

const STARS = [
  { x: 18, y: 22, c: "#FBBF24", d: 1.5 },
  { x: 78, y: 30, c: "#FFFFFF", d: 2.0 },
  { x: 28, y: 74, c: "#60A5FA", d: 1.7 },
  { x: 70, y: 68, c: "#F472B6", d: 1.9 },
];

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const SpaceVoyager = ({ size = 90 }) => {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background:
          "radial-gradient(circle at 50% 45%, #4338CA, #1E1B4B 60%, #0F172A 100%)",
      }}
    >
      <style>{`
        @keyframes sv-orbit { to { transform: rotate(360deg); } }
        @keyframes sv-orbit-rev { to { transform: rotate(-360deg); } }
        @keyframes sv-twinkle {
          0%, 100% { opacity: 0.25; }
          50%      { opacity: 1; }
        }
        @keyframes sv-bob {
          0%, 100% { transform: translateY(1px); }
          50%      { transform: translateY(-1px); }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          width: size * 0.78,
          height: size * 0.78,
          borderRadius: "9999px",
          border: "1px dashed rgba(165,180,252,0.6)",
          animation: "sv-orbit 8s linear infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: size * 0.52,
          height: size * 0.52,
          borderRadius: "9999px",
          border: "1px dashed rgba(125,211,252,0.5)",
          animation: "sv-orbit-rev 12s linear infinite",
        }}
      />

      {STARS.map((st, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${st.x}%`,
            top: `${st.y}%`,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: st.c,
            animation: `sv-twinkle ${st.d}s ease-in-out infinite alternate`,
          }}
        />
      ))}

      <svg
        width={size * 0.4}
        height={size * 0.4}
        viewBox="0 0 24 24"
        style={{
          position: "relative",
          filter: "drop-shadow(0 0 4px rgba(251,191,36,0.7))",
          animation: "sv-bob 2s ease-in-out infinite",
        }}
      >
        <path
          d="M12 2c3 2.5 4.5 6 4.5 10 0 2.2-.8 4.2-2 5.8h-5C8.3 16.2 7.5 14.2 7.5 12 7.5 8 9 4.5 12 2z"
          fill="#FBBF24"
        />
        <circle cx="12" cy="10" r="2" fill="#1E1B4B" />
        <path d="M9.5 17 L7 21 L10 19.5 Z" fill="#F97316" />
        <path d="M14.5 17 L17 21 L14 19.5 Z" fill="#F97316" />
        <path d="M11 19 q1 3 2 0" stroke="#F472B6" strokeWidth="1.2" fill="none" />
      </svg>
    </div>
  );
};

export default SpaceVoyager;

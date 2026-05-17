// CodeDash 꾸미기 - 프로필 아이콘 "Cyber Robot"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 짙은 남색 + 청록 네온 로봇 SVG + 우하단 발광 LED.

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const CyberRobot = ({ size = 90 }) => {
  const led = Math.max(5, Math.round(size * 0.1));

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        backgroundColor: "#0F172A",
      }}
    >
      <style>{`
        @keyframes cr-led {
          0%, 100% { opacity: 1;   box-shadow: 0 0 4px 1px #22D3EE; }
          50%      { opacity: 0.4; box-shadow: 0 0 2px 0px #22D3EE; }
        }
      `}</style>

      <svg
        width={size * 0.62}
        height={size * 0.62}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: "drop-shadow(0 0 4px rgba(34,211,238,0.7))" }}
      >
        <path d="M12 2v3" />
        <circle cx="12" cy="2" r="1" fill="#22D3EE" />
        <rect x="5" y="7" width="14" height="12" rx="2" />
        <circle cx="9.5" cy="12" r="1.4" fill="#22D3EE" stroke="none" />
        <circle cx="14.5" cy="12" r="1.4" fill="#22D3EE" stroke="none" />
        <path d="M9.5 16h5" />
        <path d="M5 11H3M21 11h-2" />
      </svg>

      <span
        style={{
          position: "absolute",
          right: size * 0.12,
          bottom: size * 0.12,
          width: led,
          height: led,
          borderRadius: "9999px",
          backgroundColor: "#22D3EE",
          animation: "cr-led 1.1s ease-in-out infinite",
        }}
      />
    </div>
  );
};

export default CyberRobot;

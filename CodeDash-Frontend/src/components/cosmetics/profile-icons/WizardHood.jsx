// CodeDash 꾸미기 - 프로필 아이콘 "Wizard Hood"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 보라 그라데이션 배경 + 지팡이 든 마법사 SVG 일러스트.

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const WizardHood = ({ size = 90 }) => {
  const s = Math.round(size * 0.7);

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background: "linear-gradient(160deg, #4C1D95, #312E81)",
      }}
    >
      <style>{`
        @keyframes wh-spark {
          0%, 100% { opacity: 0.2; transform: scale(0.7); }
          50%      { opacity: 1;   transform: scale(1.15); }
        }
        @keyframes wh-star {
          0%, 100% { opacity: 0.3; }
          50%      { opacity: 1; }
        }
      `}</style>

      <svg width={s} height={s} viewBox="0 0 64 64">
        {/* 별 장식 */}
        <circle cx="10" cy="12" r="1.6" fill="#FDE68A" style={{ animation: "wh-star 2s ease-in-out infinite" }} />
        <circle cx="14" cy="50" r="1.3" fill="#FDE68A" style={{ animation: "wh-star 2.4s ease-in-out infinite" }} />

        {/* 마법사 모자 */}
        <path d="M32 4 L46 34 L18 34 Z" fill="#6D28D9" />
        <path d="M32 4 L40 21 L30 25 Z" fill="#7C3AED" />
        <polygon points="32,2 34,7 39,7 35,10 37,15 32,12 27,15 29,10 25,7 30,7" fill="#FCD34D" />
        {/* 모자 챙 */}
        <ellipse cx="32" cy="35" rx="17" ry="4.5" fill="#5B21B6" />
        {/* 후드 안 얼굴 */}
        <ellipse cx="32" cy="40" rx="9" ry="8" fill="#1E1B4B" />
        {/* 눈 */}
        <circle cx="29" cy="39" r="1.5" fill="#FCD34D" />
        <circle cx="35" cy="39" r="1.5" fill="#FCD34D" />
        {/* 수염 */}
        <path d="M25 43 Q32 58 39 43 Q32 50 25 43 Z" fill="#E5E7EB" />
        {/* 로브 */}
        <path d="M22 47 L42 47 L48 62 L16 62 Z" fill="#6D28D9" />
        <path d="M27 52 h10 M25 57 h14" stroke="#FCD34D" strokeWidth="1" strokeDasharray="2 2" />
        {/* 지팡이 */}
        <line x1="46" y1="30" x2="52" y2="60" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="45" cy="27" r="3.5" fill="#22D3EE" style={{ transformOrigin: "45px 27px", animation: "wh-spark 1.4s ease-in-out infinite" }} />
      </svg>
    </div>
  );
};

export default WizardHood;

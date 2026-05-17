// CodeDash 꾸미기 - 프로필 아이콘 "Flame Dragon"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 회전 광원 + 흔들리는 메인 불꽃 + 좌우 보조 불꽃 + 잔불 입자.

const FLAME = "M50 6 C 62 26 70 36 64 56 C 60 74 40 78 36 62 C 30 70 22 64 24 52 C 26 40 40 38 38 24 C 44 30 46 30 50 6 Z";
const EMBERS = [
  { x: 38, dur: 2.4, delay: 0 },
  { x: 50, dur: 3.0, delay: 0.6 },
  { x: 60, dur: 2.7, delay: 1.1 },
  { x: 46, dur: 3.3, delay: 1.7 },
];

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const FlameDragon = ({ size = 90 }) => {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background: "linear-gradient(160deg, #7F1D1D, #DC2626, #F97316)",
      }}
    >
      <style>{`
        @keyframes fd-rotate { to { transform: rotate(360deg); } }
        @keyframes fd-flicker {
          0%   { transform: scale(1) rotate(0deg) translateY(0); }
          25%  { transform: scale(1.05) rotate(-2deg) translateY(-1px); }
          50%  { transform: scale(0.97) rotate(1deg) translateY(1px); }
          75%  { transform: scale(1.03) rotate(2deg) translateY(-1px); }
          100% { transform: scale(1) rotate(0deg) translateY(0); }
        }
        @keyframes fd-core {
          0%,100% { opacity: 0.85; transform: scale(0.9); }
          50%     { opacity: 1;    transform: scale(1.1); }
        }
        @keyframes fd-left {
          0%,100% { transform: scaleY(0.85) rotate(-6deg); }
          50%     { transform: scaleY(1.1) rotate(4deg); }
        }
        @keyframes fd-right {
          0%,100% { transform: scaleY(1.05) rotate(5deg); }
          50%     { transform: scaleY(0.85) rotate(-4deg); }
        }
        @keyframes fd-ember {
          0%   { transform: translateY(0) scale(1);   opacity: 0; }
          20%  { opacity: 1; }
          100% { transform: translateY(-${Math.round(size * 0.5)}px) scale(0.3); opacity: 0; }
        }
      `}</style>

      {/* 회전 conic 광원 */}
      <div
        style={{
          position: "absolute",
          width: size * 1.6,
          height: size * 1.6,
          background:
            "conic-gradient(from 0deg, rgba(253,224,71,0.0), rgba(253,224,71,0.45), rgba(248,113,113,0.0), rgba(253,224,71,0.45), rgba(253,224,71,0.0))",
          animation: "fd-rotate 4s linear infinite",
        }}
      />

      <svg
        width={size * 0.78}
        height={size * 0.78}
        viewBox="0 0 100 100"
        style={{ position: "relative" }}
      >
        <defs>
          <radialGradient id="fd-grad" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="78%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </radialGradient>
        </defs>

        {/* 좌우 보조 불꽃 */}
        <path d={FLAME} fill="#FCA5A5" transform="translate(8 58) scale(0.22)" style={{ transformOrigin: "center", animation: "fd-left 0.6s ease-in-out infinite" }} />
        <path d={FLAME} fill="#FCA5A5" transform="translate(70 58) scale(0.22)" style={{ transformOrigin: "center", animation: "fd-right 0.7s ease-in-out 0.15s infinite" }} />

        {/* 메인 불꽃 */}
        <path
          d={FLAME}
          fill="url(#fd-grad)"
          style={{ transformOrigin: "50px 55px", animation: "fd-flicker 1.2s ease-in-out infinite" }}
        />
        {/* 속불꽃 */}
        <ellipse
          cx="48"
          cy="58"
          rx="11"
          ry="17"
          fill="#FFFBEB"
          style={{ transformOrigin: "48px 58px", animation: "fd-core 0.7s ease-in-out infinite" }}
        />
      </svg>

      {/* 잔불 입자 */}
      {EMBERS.map((e, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            bottom: size * 0.2,
            left: `${e.x}%`,
            width: 3,
            height: 3,
            borderRadius: "9999px",
            background: "#FDE68A",
            animation: `fd-ember ${e.dur}s linear ${e.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
};

export default FlameDragon;

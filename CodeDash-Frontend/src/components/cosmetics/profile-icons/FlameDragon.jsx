// CodeDash 꾸미기 - 프로필 아이콘 "Flame Dragon"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 구조: ① 클립 레이어(회전 광원 + 잔불) = 항상 아이콘 박스 안에 가둠
//        ② 불꽃 레이어(svg, overflow:visible) = hover 시 큰 불꽃이 박스 밖으로
//   작은 불꽃 2개는 좌우 대칭이 아니라 빈 공간을 채우도록 비대칭 배치
//   (하나는 우측 하단, 하나는 좌측 중단~하단 사이).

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
      className="fd-root relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background: "linear-gradient(160deg, #7F1D1D, #DC2626, #F97316)",
        overflow: "visible",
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
        @keyframes fd-s1 {
          0%,100% { transform: scaleY(0.82) rotate(-7deg); }
          50%     { transform: scaleY(1.14) rotate(6deg); }
        }
        @keyframes fd-s2 {
          0%,100% { transform: scaleY(1.1) rotate(7deg); }
          50%     { transform: scaleY(0.8) rotate(-6deg); }
        }
        @keyframes fd-ember {
          0%   { transform: translateY(0) scale(1);   opacity: 0; }
          20%  { opacity: 1; }
          100% { transform: translateY(-${Math.round(size * 0.5)}px) scale(0.3); opacity: 0; }
        }

        /* 큰 불꽃 그룹: 바닥 기준으로 스케일 → 위로 솟구치듯 */
        .fd-main {
          transform-box: fill-box;
          transform-origin: bottom center;
          transition: transform 0.28s ease;
        }
        /* hover 임팩트: 큰 불꽃 ~1.5배 + 광원 가속 + 속불꽃·glow 강화.
           불꽃 svg 는 overflow:visible 이라 박스 밖으로 솟아도 안 잘림. */
        .fd-root:hover .fd-main  { transform: scale(1.5); }
        .fd-root:hover .fd-svg   { filter: drop-shadow(0 0 ${Math.round(size * 0.12)}px rgba(253,224,71,0.85)); }
        .fd-root:hover .fd-conic { animation-duration: 1.6s; }
        .fd-root:hover .fd-core  { fill: #FFFFFF; }
      `}</style>

      {/* ① 클립 레이어 — 회전 광원 + 잔불은 항상 아이콘 안에만 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: size * 0.2,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          className="fd-conic"
          style={{
            position: "absolute",
            width: size * 1.6,
            height: size * 1.6,
            background:
              "conic-gradient(from 0deg, rgba(253,224,71,0.0), rgba(253,224,71,0.45), rgba(248,113,113,0.0), rgba(253,224,71,0.45), rgba(253,224,71,0.0))",
            animation: "fd-rotate 4s linear infinite",
          }}
        />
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

      {/* ② 불꽃 레이어 — svg overflow:visible → hover 시 박스 밖으로 */}
      <svg
        className="fd-svg"
        width={size * 0.78}
        height={size * 0.78}
        viewBox="0 0 100 100"
        style={{
          position: "relative",
          overflow: "visible",
          transition: "filter 0.28s ease",
        }}
      >
        <defs>
          <radialGradient id="fd-grad" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="78%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </radialGradient>
          <radialGradient id="fd-grad-sm" cx="50%" cy="65%" r="60%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="45%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#B91C1C" />
          </radialGradient>
        </defs>

        {/* 작은 불꽃 ① — 우측 하단(더 우측으로) */}
        <g transform="translate(70 56) scale(0.40)">
          <path
            d={FLAME}
            fill="url(#fd-grad-sm)"
            style={{ transformOrigin: "46px 42px", animation: "fd-s1 0.55s ease-in-out infinite" }}
          />
        </g>
        {/* 작은 불꽃 ② — 반대편(좌측) 중단~하단 사이(더 좌측으로) */}
        <g transform="translate(-4 38) scale(0.32)">
          <path
            d={FLAME}
            fill="url(#fd-grad-sm)"
            style={{ transformOrigin: "46px 42px", animation: "fd-s2 0.68s ease-in-out 0.15s infinite" }}
          />
        </g>

        {/* 메인 큰 불꽃 (hover 시 그룹째 1.5배, 박스 밖으로 솟음) */}
        <g className="fd-main">
          <path
            d={FLAME}
            fill="url(#fd-grad)"
            style={{ transformOrigin: "50px 55px", animation: "fd-flicker 1.2s ease-in-out infinite" }}
          />
          {/* 속불꽃 */}
          <ellipse
            className="fd-core"
            cx="48"
            cy="58"
            rx="11"
            ry="17"
            fill="#FFFBEB"
            style={{ transformOrigin: "48px 58px", animation: "fd-core 0.7s ease-in-out infinite" }}
          />
        </g>
      </svg>
    </div>
  );
};

export default FlameDragon;

// CodeDash 꾸미기 - 프로필 아이콘 "Space Voyager"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 우주선을 +60° 로 틀어(이전의 반대 방향) 크게 비행 자세를 잡고,
//   hover 시 60° 지점에서 바로 출발해 아이콘 "밖으로" 나가 한 바퀴 돈다.
//   궤도 중 스케일을 키웠다 줄여 입체(원근)감을 준다.

const STARS = [
  { x: 18, y: 22, c: "#FBBF24", d: 1.5 },
  { x: 78, y: 30, c: "#FFFFFF", d: 2.0 },
  { x: 28, y: 74, c: "#60A5FA", d: 1.7 },
  { x: 70, y: 68, c: "#F472B6", d: 1.9 },
];

const TILT = 55; // 비행 기울기 & 토성 고리 평면 기울기(55°)

/**
 * 정사각형 프로필 아이콘. 기본 90px, 작은 곳은 32~44.
 * @param {import("../types.js").ProfileIconProps} props
 */
const SpaceVoyager = ({ size = 90 }) => {
  // 토성 고리형 궤도: 55° 로 기울어진 "납작한 타원" + 원근 스케일.
  //   0% 중심 → 10% 55° 로 직진 발사(아이콘 밖) → 10~90% 고리 한 바퀴
  //   → 90~100% 직진 복귀. 100%==0%(중심) 라 hover 동안 매끄럽게 반복.
  const A = Math.round(size * 0.42); // 고리 장축(아이콘 밖까지)
  const B = Math.round(size * 0.42 * 0.3); // 단축(납작 → 기울어진 고리)
  const T = (TILT * Math.PI) / 180;
  const cosT = Math.cos(T);
  const sinT = Math.sin(T);
  // 발사 도착점은 ring 의 첫 프레임(φ=0 → (A·cosT, A·sinT) = 55° 방향)이
  // 그대로 담당한다 → 0%(중심)→10% 보간이 곧 55° 직진 발사.

  const ORBIT_STEPS = 24;
  // 각 스텝의 화면 좌표 + 진행방향(접선) 각도 + 원근 스케일을 계산.
  // 접선 각도는 ±180° 경계에서 튀지 않도록 누적 언랩 → 한 바퀴에
  // 정확히 360° 만 감겨 우주선 앞코가 항상 진행 방향을 향함(역주행 X).
  // (클로저 변형을 피하려고 일반 for 루프로 const 배열을 구성)
  const frames = [];
  for (let k = 0; k <= ORBIT_STEPS; k += 1) {
    const phi = (k / ORBIT_STEPS) * 2 * Math.PI;
    const u = A * Math.cos(phi); // 고리 평면 장축 성분
    const v = B * Math.sin(phi); // 고리 평면 단축 성분
    // 평면을 55° 회전 → 화면 좌표(기울어진 토성 고리)
    const x = Math.round(u * cosT - v * sinT);
    const y = Math.round(u * sinT + v * cosT);
    // 접선(속도) 벡터 = d/dφ 화면좌표
    const du = -A * Math.sin(phi);
    const dv = B * Math.cos(phi);
    const dx = du * cosT - dv * sinT;
    const dy = du * sinT + dv * cosT;
    // 우주선 앞코는 기본 위쪽(0,-1). rotate(θ) 후 (sinθ,-cosθ) 이므로
    // 속도 방향과 맞추려면 θ = atan2(dx, -dy).
    let rot = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (k > 0) {
      const prev = frames[k - 1].rotNum;
      while (rot - prev > 180) rot -= 360;
      while (rot - prev < -180) rot += 360;
    }
    // 앞(sinφ>0)=가까움→큼, 뒤=멀어짐→작음 (원근 입체감)
    const s = (1 + 0.35 * Math.sin(phi)).toFixed(3);
    frames.push({ x, y, rotNum: rot, rot: rot.toFixed(2), s });
  }

  const rot0 = frames[0].rot;
  const rotLast = frames[ORBIT_STEPS].rot; // ≈ rot0 + 360 (한 바퀴)
  const ring = frames
    .map((f, k) => {
      const pct = (10 + (k / ORBIT_STEPS) * 80).toFixed(2);
      return `${pct}% { transform: translate(${f.x}px, ${f.y}px) rotate(${f.rot}deg) scale(${f.s}); }`;
    })
    .join("\n");

  const orbitFrames = `
    0% { transform: translate(0px,0px) rotate(${rot0}deg) scale(0.55); }
    ${ring}
    100% { transform: translate(0px,0px) rotate(${rotLast}deg) scale(0.55); }
  `;

  return (
    <div
      aria-hidden="true"
      className="sv-root relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background:
          "radial-gradient(circle at 50% 45%, #4338CA, #1E1B4B 60%, #0F172A 100%)",
        overflow: "visible",
      }}
    >
      <style>{`
        @keyframes sv-orbit { to { transform: rotate(360deg); } }
        @keyframes sv-orbit-rev { to { transform: rotate(-360deg); } }
        @keyframes sv-twinkle {
          0%, 100% { opacity: 0.25; }
          50%      { opacity: 1; }
        }
        /* 평상시: 55° 자세로 살짝 드리프트하며 날아가는 느낌 */
        @keyframes sv-drift {
          0%,100% { transform: translate(0,0) rotate(${TILT}deg); }
          50%     { transform: translate(-3px,3px) rotate(${TILT + 6}deg); }
        }
        /* hover: 55° 로 직진 발사 → 아이콘 밖, 토성 고리처럼 입체 선회 */
        @keyframes sv-fly {
          ${orbitFrames}
        }
        .sv-ship {
          animation: sv-drift 3s ease-in-out infinite;
        }
        .sv-root:hover .sv-ship {
          animation: sv-fly 4.5s linear infinite;
        }
      `}</style>

      {/* 궤도 링 + 별 — 아이콘 안쪽 장식(아이콘보다 작아 밖으로 안 샘) */}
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
        className="sv-ship"
        width={size * 0.62}
        height={size * 0.62}
        viewBox="0 0 24 24"
        style={{
          position: "relative",
          zIndex: 1,
          filter: "drop-shadow(0 0 5px rgba(251,191,36,0.75))",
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

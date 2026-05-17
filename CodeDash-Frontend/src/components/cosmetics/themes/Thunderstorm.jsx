// CodeDash 꾸미기 - 테마 "Thunderstorm"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 사선 빗줄기 + 7초 주기 번개 점멸.

// 빗줄기 40개 — 모듈 스코프 상수
const RAIN = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 2.5) % 100, // %
  h: 8 + ((i * 3) % 7), // 8~14px
  dur: 0.5 + ((i * 0.07) % 0.5), // 0.5~1.0s
  delay: (i * 0.13) % 2,
}));

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const Thunderstorm = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ts-rain {
          0%   { transform: rotate(95deg) translateX(0);    opacity: 0; }
          10%  { opacity: 0.7; }
          100% { transform: rotate(95deg) translateX(340px); opacity: 0; }
        }
        @keyframes ts-flash {
          0%, 87%, 100% { opacity: 0; }
          88%, 90%      { opacity: 0.85; }
          92%           { opacity: 0.15; }
          94%           { opacity: 0.7; }
          96%           { opacity: 0; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, #07131C, #305472)" }}
      >
        {RAIN.map((r, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              top: "-10%",
              left: `${r.left}%`,
              width: 1,
              height: r.h,
              background:
                "linear-gradient(to bottom, transparent, #ABC2E9)",
              animation: `ts-rain ${r.dur}s linear ${r.delay}s infinite`,
            }}
          />
        ))}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.9), rgba(255,255,255,0))",
            animation: "ts-flash 7s linear infinite",
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default Thunderstorm;

// CodeDash 꾸미기 - 테마 "Meteor Shower"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 밤하늘 위로 사선(-45deg) 유성우가 좌→우로 흐른다.

// 유성 8개 — 모듈 스코프 상수
const METEORS = Array.from({ length: 8 }, (_, i) => ({
  len: 50 + ((i * 13) % 31), // 50~80px
  top: 4 + ((i * 12.5) % 86), // %
  dur: 2.2 + ((i * 0.6) % 2.6), // 2.2~4.8s
  delay: (i * 0.8) % 5,
}));

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const MeteorShower = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ms-fall {
          0%   { transform: translate3d(-40px, 0, 0);   opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: translate3d(420px, 0, 0);   opacity: 0; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 30% 20%, #0D1D31 0%, #0C0D13 70%)",
        }}
      >
        <div
          className="absolute"
          style={{
            inset: "-30%",
            transform: "rotate(-45deg)",
          }}
        >
          {METEORS.map((m, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                top: `${m.top}%`,
                left: "-10%",
                width: m.len,
                height: 2,
                borderRadius: 2,
                background:
                  "linear-gradient(45deg, #6EC1FF, rgba(110,193,255,0))",
                filter: "drop-shadow(0 0 4px #6EC1FF)",
                animation: `ms-fall ${m.dur}s linear ${m.delay}s infinite`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default MeteorShower;

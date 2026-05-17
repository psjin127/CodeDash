// CodeDash 꾸미기 - 테마 "Meteor Shower"
// 원본 CodePen(SCSS) 재현: 하단이 푸르게 빛나는 밤하늘 + 사선(-45deg)
// 유성우. 각 유성 = 래퍼(fall: 사선 이동) > [꼬리(tail-fade: 타서 줄며 소멸)
// + 머리 십자 스파클 2개(blink)]. SCSS @for/random 은 JS 모듈스코프 난수로,
// 의사요소(::before/::after)는 추가 span 으로 대체. 원본 em/vh 는 박스 크기에
// 맞춰 px/% 로 스케일 조정. Sass·외부 리소스·새 패키지 없음.

const STAR_COLOR = "#CFE9FF"; // 원본 --star-color(미정의) → 밝은 아이시 블루

// 모듈 스코프 1회 난수 — 매 렌더 고정(현재 파일 패턴 유지).
const rand = (min, max) => min + Math.random() * (max - min);
const METEORS = Array.from({ length: 28 }, () => {
  const len = Math.round(rand(60, 120)); // 꼬리 길이(px) — 원본 5~7.5em
  return {
    top: +rand(-15, 115).toFixed(2), // % — 사선 밴드 전체 분산(원본 0~100vh)
    len,
    head: Math.max(4, Math.round(len / 6)), // 머리 폭(원본 tail/6)
    dur: +rand(6, 12).toFixed(2), // s — 원본 6~12s
    delay: +rand(0, 10).toFixed(2), // s — 원본 0~10s
  };
});

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const MeteorShower = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ms-fall {
          from { transform: translate3d(1100px, 0, 0); }
          to   { transform: translate3d(-1100px, 0, 0); }
        }
        @keyframes ms-tail-fade {
          0%, 50%  { transform: scaleX(1); opacity: 1; }
          70%, 80% { transform: scaleX(0); opacity: .4; }
          100%     { transform: scaleX(0); opacity: 0; }
        }
        @keyframes ms-blink { 50% { opacity: .6; } }
      `}</style>

      {/* 배경 글로우는 회전하지 않는 레이어에(원본 body 그라데이션) */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at bottom, #0D1D31 0%, #0C0D13 100%)",
        }}
      >
        {/* 별필드: 박스보다 크게 두고 -45deg 회전(원본 .stars) */}
        <div
          className="absolute"
          style={{ inset: "-50%", transform: "rotate(-45deg)" }}
        >
          {METEORS.map((m, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                top: `${m.top}%`,
                left: 0,
                height: 2,
                color: STAR_COLOR,
                filter: "drop-shadow(0 0 5px currentColor)",
                willChange: "transform",
                animation: `ms-fall ${m.dur}s linear ${m.delay}s infinite`,
              }}
            >
              {/* 꼬리: 머리에서 멀어질수록 투명. scaleX 로 타서 줄며 소멸 */}
              <span
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: m.len,
                  height: "100%",
                  borderRadius: 9999,
                  background:
                    "linear-gradient(45deg, currentColor, transparent)",
                  transformOrigin: "left center",
                  willChange: "transform, opacity",
                  animation: `ms-tail-fade ${m.dur}s ease-out ${m.delay}s infinite`,
                }}
              />
              {/* 머리 십자 스파클 2개(원본 ::before/::after, +45 / -45 회전) */}
              {[45, -45].map((deg) => (
                <span
                  key={deg}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: -m.head / 2,
                    width: m.head,
                    height: "100%",
                    borderRadius: 9999,
                    background:
                      "linear-gradient(45deg, transparent, currentColor, transparent)",
                    transform: `rotate(${deg}deg)`,
                    animation: `ms-blink 2s linear ${m.delay}s infinite`,
                  }}
                />
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default MeteorShower;

// CodeDash 꾸미기 - 테마 "Thunderstorm"
// 원본 CodePen(SCSS) 분위기 재현: 어두운 폭풍 하늘 + 가늘고 긴 빗줄기가
// 촘촘히 "수직"으로 가속하며 쏟아지고, 불규칙한 주기로 하늘 전체가 번쩍.
// 원본의 마우스 바람 조작(--angle 가변)·클릭 번개·커서/안내 UI 는 전부 제거.
// 사용자 입력에 반응하는 코드 0개(핸들러 없음). 비는 항상 똑바로 아래로.
// SCSS @for/nth-child/@property 는 JS 모듈스코프 난수 + 단일 <style> 키프레임으로 대체.

const RAIN_COLOR = "#ABC2E9"; // 원본 border-bottom-color

// 모듈 스코프 1회 난수 — 매 렌더 고정(현재 파일 패턴 유지).
const rand = (min, max) => min + Math.random() * (max - min);
const RAIN = Array.from({ length: 150 }, () => {
  const dur = +rand(0.55, 1.25).toFixed(3); // s — 폭우 속도
  return {
    left: +rand(0, 100).toFixed(3), // % — 가로 전 범위 분산
    h: Math.round(rand(8, 26)), // px — 줄기 길이 제각각(짧은~긴)
    op: +rand(0.2, 0.85).toFixed(3), // 원본 opacity 0~0.9
    dur,
    delay: -+rand(0, dur * 3).toFixed(3), // 음수 딜레이로 스태거 → 끊김 없는 폭우
  };
});

// 자동 번개 레이어 2겹: 주기가 다른(7.3s / 10.5s) 동일 키프레임을
// 겹쳐 번쩍임이 불규칙해 보이게 한다(클릭 트리거 없음).
const FLASH_LAYERS = [
  { dur: 7.3, delay: -2.1, peak: 0.85 },
  { dur: 10.5, delay: -6.4, peak: 0.7 },
];

/**
 * 절대 위치 배경 위에 children을 z-index로 올린다. 미장착 시 사용 안 함.
 * @param {import("../types.js").ThemeProps} props
 */
const Thunderstorm = ({ children }) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <style>{`
        @keyframes ts-rain {
          0%   { transform: translateY(0); }
          100% { transform: translateY(760px); }
        }
        /* 짧고 날카로운 전체 하늘 번쩍임 — 연속 2번(번개 더블 스트라이크) */
        @keyframes ts-flash {
          0%, 90%, 100% { opacity: 0; }
          91%   { opacity: 1; }
          92.5% { opacity: .18; }
          94%   { opacity: .85; }
          96%   { opacity: 0; }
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
              top: -28,
              left: `${r.left}%`,
              width: 1,
              height: r.h,
              opacity: r.op,
              background: `linear-gradient(to bottom, transparent, ${RAIN_COLOR})`,
              willChange: "transform",
              // ease-in = 낙하 가속, 음수 delay = 시작 흩어짐
              animation: `ts-rain ${r.dur}s ease-in ${r.delay}s infinite`,
            }}
          />
        ))}

        {FLASH_LAYERS.map((f, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              background:
                "radial-gradient(circle at 38% -10%, rgba(255,255,255,0.45), rgba(255,255,255,0) 45%)," +
                ` linear-gradient(180deg, rgba(255,255,255,${f.peak}), rgba(255,255,255,${(
                  f.peak * 0.3
                ).toFixed(3)}))`,
              willChange: "opacity",
              animation: `ts-flash ${f.dur}s linear ${f.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

export default Thunderstorm;

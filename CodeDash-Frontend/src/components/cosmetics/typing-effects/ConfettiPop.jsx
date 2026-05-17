// CodeDash 꾸미기 - 타이핑 효과 "Confetti Pop"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 컨셉: Particle Spark 의 반대. 키 입력마다 색종이 사각 조각이 커서 중심보다
//   "조금 아래"에서 생겨, 일정 간격으로 줄줄이(차례차례) 회전·흩날리며
//   아래로 더 떨어져 사라진다(발동 위치 = position).
// Particle Spark 대비: 둥근 점→사각 색종이 / 위로 솟음→아래로 낙하 /
//   ease-out(감속)→ease-in(중력 가속) / scale 축소→회전 tumble.

import { useEffect, useState } from "react";

const STAGGER = 0.06; // 조각 간 발사 간격(s) — 일정 간격으로 줄줄이 사라지게
const LIFETIME = 0.52; // 조각 1개 낙하 수명(s)
// 커서 중심보다 "조금 아래"에서 생성 → 글자 안 가리고 거기서 더 아래로 낙하.
const BASE_Y = 7; // px, 커서 중심 기준 아래쪽

// 조각별: 색 / 크기(w,h) / 시작 x(좁게 흩어짐) / 낙하 중 가로 드리프트(driftX)
// / 추가 낙하 거리(fallY) / 회전량·방향(rot). 딜레이는 i*STAGGER 로 줄줄이.
const CONFETTI = [
  { color: "#F472B6", w: 4, h: 6, x: -11, driftX: -14, fallY: 24, rot: -300 },
  { color: "#FCD34D", w: 5, h: 7, x: -5, driftX: -6, fallY: 28, rot: 380 },
  { color: "#60A5FA", w: 4, h: 6, x: 1, driftX: 4, fallY: 26, rot: -420 },
  { color: "#34D399", w: 5, h: 7, x: 7, driftX: 10, fallY: 30, rot: 340 },
  { color: "#F472B6", w: 4, h: 6, x: 12, driftX: 16, fallY: 22, rot: 300 },
];

// visible 해제 = 마지막 조각 종료 + 잔상 방지 버퍼.
const TOTAL_MS = ((CONFETTI.length - 1) * STAGGER + LIFETIME) * 1000 + 120;

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ConfettiPop = ({ triggerId, position }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), TOTAL_MS);
    return () => clearTimeout(timer);
  }, [triggerId]);

  if (!visible) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: position?.x ?? 0, top: position?.y ?? 0 }}
    >
      <style>{`
        @keyframes cp-fall {
          0%   { opacity: 0; transform: translate(0, 0) rotate(0deg) scale(0.7); }
          18%  { opacity: 1; transform: translate(0, 0) rotate(40deg) scale(1); }
          100% { opacity: 0;
                 transform: translate(var(--cp-x), var(--cp-y))
                            rotate(var(--cp-rot)) scale(0.95); }
        }
      `}</style>

      {CONFETTI.map((c, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: c.x,
            top: BASE_Y,
            width: c.w,
            height: c.h,
            background: c.color,
            borderRadius: 1,
            // 조각별 가변값을 CSS 변수로 → 키프레임 100%에서 사용.
            "--cp-x": `${c.driftX}px`,
            "--cp-y": `${c.fallY}px`,
            "--cp-rot": `${c.rot}deg`,
            // both: delay 동안 0%(투명) 유지 + 종료 후 100%(투명) 유지
            // → 차례 전/후 모두 안 보임(미리 깔리는 문제 제거).
            // ease-in: 떨어질수록 빨라지는 중력 느낌(Spark 의 ease-out 반대).
            animation: `cp-fall ${LIFETIME}s ease-in ${i * STAGGER}s both`,
          }}
        />
      ))}
    </span>
  );
};

export default ConfettiPop;

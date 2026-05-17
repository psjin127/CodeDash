// CodeDash 꾸미기 - 타이핑 효과 "Particle Spark"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 키 입력 시 점이 자기 차례 전엔 안 보이다가, 약간의 간격으로 아래에서
// 하나씩 솟아올라 작아지며 사라진다(동시 표시 ~3개, 발동 위치 = position).

import { useEffect, useState } from "react";

// 점 간 stagger(s) / 점 1개 수명(s). 전체 = (n-1)*STAGGER + LIFETIME.
// 수명은 stagger 박자에 맞춰 4배로 잡아 항상 ~3개가 겹쳐 보이게 한다.
const STAGGER = 0.13;
const LIFETIME = STAGGER * 4; // = 0.52s (박자 연동, 조금 늦춤)
const SIZE = 4; // 점 지름(px)
// 다음에 칠 글자(커서)는 가리지 않도록, 커서 중심보다 위에서 솟게 하는 기준 y.
// (효과 발동 위치 = 커서 글자 중심. 여기서 위로 올려 글자 가독성 확보)
const BASE_Y = -15; // px, 커서 중심 기준 위쪽(글자 바로 위에서 조금 ↑)

// 보기 좋은 3색. x = 가로로 좁게만 흩어 글자 위에 작게 모이게(폭 ↓).
const SPARKS = [
  { color: "#FCD34D", x: -6 },
  { color: "#F472B6", x: 0 },
  { color: "#60A5FA", x: 6 },
];

// visible 해제 = 마지막 점 종료 + 잔상 방지 버퍼. (n-1)*0.13+0.55 ≈ 0.81s → ~0.93s
const TOTAL_MS = ((SPARKS.length - 1) * STAGGER + LIFETIME) * 1000 + 120;

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const ParticleSpark = ({ triggerId, position }) => {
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
        @keyframes ps-spark-up {
          0%   { opacity: 0; transform: translateY(3px) scale(0.55); }
          25%  { opacity: 0.85; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-12px) scale(0.3); }
        }
      `}</style>

      {SPARKS.map((s, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: BASE_Y,
            width: SIZE,
            height: SIZE,
            borderRadius: "9999px",
            background: s.color,
            // both: delay 동안 0%(투명) 유지 + 종료 후 100%(투명) 유지
            // → 차례 전/후 모두 안 보임(타이핑 전 미리 깔리는 문제 제거).
            animation: `ps-spark-up ${LIFETIME}s ease-out ${i * STAGGER}s both`,
          }}
        />
      ))}
    </span>
  );
};

export default ParticleSpark;

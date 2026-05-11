// CodeDash Battle - 데미지/회복 텍스트 떠오름 효과 (단일 표시)
// 원본: codedash_battle_demo_7.html (.damage-text 483~499줄, showDamage 2515~2525줄)
// 단계 3-C ④에서 신설.
// keyframes 'battleDamageFloat'는 BattleScreen.jsx의 <style> 블록에 정의됨.

const COLOR_DMG = "#f87171";   // 빨강 — 받은 피해
const COLOR_HEAL = "#4ade80";  // 초록 — 회복

const DamageText = ({ amount }) => {
  if (amount === 0) return null;

  const isHeal = amount > 0;
  const abs = Math.abs(amount);
  // 정수면 그대로, 소수면 .toFixed(1) — 원본 demo 2522줄 동일
  const text = abs % 1 ? abs.toFixed(1) : String(abs);
  const sign = isHeal ? "+" : "−"; // U+2212 마이너스 (원본 demo와 동일)

  return (
    <span
      style={{
        position: "absolute",
        right: 0,
        top: -4,
        fontSize: 22,
        fontWeight: 900,
        pointerEvents: "none",
        zIndex: 10,
        textShadow: "0 0 8px rgba(0,0,0,0.8)",
        color: isHeal ? COLOR_HEAL : COLOR_DMG,
        animation: "battleDamageFloat 0.9s ease-out forwards",
      }}
    >
      {sign}
      {text}
    </span>
  );
};

export default DamageText;

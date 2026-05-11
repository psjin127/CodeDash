// CodeDash Battle - 봇 처치 알림 popup (랭킹 모드 전용)
// 봇 HP 0 도달 시 "BOT N DOWN!" 1.2초 표시 → 다음 봇/코드로 자동 전환
// 디자인: DebuffNotice.jsx 기반 (animation/위치 동일), 노란색 톤
// keyframes 'battleNoticePop'은 BattleScreen.jsx의 <style>에 정의됨 — 재사용 X (BattleScreen이 unmount된 직후 표시되므로)
//   → 이 컴포넌트는 자체 <style> 블록으로 keyframes 포함

import { useEffect, useState } from "react";
import { COLORS } from "./battleColors";

const NOTICE_DURATION_MS = 1200; // 사용자 결정: 1.2초 표시 후 자동 전환

const BotDownNotice = ({ notice, onDone }) => {
  // notice = { id, botIdx } 또는 null. id가 변할 때마다 새 popup 트리거
  const [visibleId, setVisibleId] = useState(null);

  useEffect(() => {
    if (!notice) return;
    setVisibleId(notice.id);
    const t = setTimeout(() => {
      setVisibleId((cur) => (cur === notice.id ? null : cur));
      if (onDone) onDone();
    }, NOTICE_DURATION_MS);
    return () => clearTimeout(t);
  }, [notice?.id]);

  if (!notice || visibleId !== notice.id) return null;
  const { botIdx } = notice;

  return (
    <>
      {/* keyframes: BattleScreen이 unmount된 상태에서도 사용 가능하도록 자체 정의 */}
      <style>{`
        @keyframes botDownPop {
          0%   { transform: translateX(-50%) scale(0);   opacity: 0; }
          15%  { transform: translateX(-50%) scale(1.15); opacity: 1; }
          85%  { transform: translateX(-50%) scale(1);   opacity: 1; }
          100% { transform: translateX(-50%) scale(0.95); opacity: 0; }
        }
      `}</style>
      <div
        key={notice.id}
        style={{
          position: "fixed",
          top: "35%",
          left: "50%",
          transform: "translateX(-50%) scale(0)",
          zIndex: 80,
          background: COLORS.surface,
          padding: "24px 48px",
          borderRadius: 16,
          border: `2px solid ${COLORS.accent}`,
          color: COLORS.accent,
          textAlign: "center",
          pointerEvents: "none",
          animation: `botDownPop ${NOTICE_DURATION_MS}ms ease-out forwards`,
          boxShadow: `0 12px 40px ${COLORS.accent}55, 0 0 80px ${COLORS.accent}33`,
        }}
      >
        <div style={{ fontSize: 56, marginBottom: 8 }}>⚔️</div>
        <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "0.05em" }}>
          BOT {botIdx} DOWN!
        </div>
      </div>
    </>
  );
};

export default BotDownNotice;

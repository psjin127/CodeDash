// CodeDash Battle - 디버프 발동 알림 popup (화면 중앙)
// 원본: codedash_battle_demo_7.html (.debuff-notice 535~558, noticePop 551~556, showDebuffNotice 2534~2542)
// 단계 3-D-2에서 신설.
// keyframes 'battleNoticePop'는 BattleScreen.jsx의 <style> 블록에 정의됨.

import { useEffect, useState } from "react";

const NOTICE_DURATION_MS = 1000; // animation 길이와 동일

const DebuffNotice = ({ notice }) => {
  // notice = { id, debuff } 또는 null. id가 변할 때마다 새 popup 트리거
  const [visibleId, setVisibleId] = useState(null);

  useEffect(() => {
    if (!notice) return;
    setVisibleId(notice.id);
    const t = setTimeout(() => {
      setVisibleId((cur) => (cur === notice.id ? null : cur));
    }, NOTICE_DURATION_MS);
    return () => clearTimeout(t);
  }, [notice?.id]);

  if (!notice || visibleId !== notice.id) return null;
  const { debuff } = notice;

  return (
    <div
      key={notice.id}
      style={{
        position: "fixed",
        top: "35%",
        left: "50%",
        transform: "translateX(-50%) scale(0)",
        zIndex: 80,
        background: "rgba(0,0,0,0.85)",
        padding: "20px 40px",
        borderRadius: 12,
        border: `2px solid ${debuff.color}`,
        color: debuff.color,
        textAlign: "center",
        pointerEvents: "none",
        animation: "battleNoticePop 1s ease-out forwards",
      }}
    >
      <div style={{ fontSize: 56, marginBottom: 8 }}>{debuff.icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800 }}>{debuff.name}!</div>
    </div>
  );
};

export default DebuffNotice;

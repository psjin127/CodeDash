// CodeDash 꾸미기 - 타이핑 효과 "Glitch"
// 꾸미기 시스템 단계 2/7에서 신설. 단계 6에서 실제 시각 효과 구현 완료.
// 재구성: "Hi" 하드코딩 제거 → 방금 친 글자(char prop)를 그대로 받아
//   빨강/파랑 채널이 분리·흔들리며 가로로 찢기는 RGB 디지털 노이즈로 만든다.
//   글자는 커서 위치에 중앙 정렬되어 타이핑을 따라간다.

import { useEffect, useState } from "react";

// 한 글자 RGB 노이즈 수명(ms). 짧고 빠르게 번쩍이고 사라진다.
const LIFETIME_MS = 460;

// 3개 채널 레이어 공통 글리프 스타일. (left/top 0 + 컨테이너 중앙정렬)
const baseGlyph = {
  position: "absolute",
  left: 0,
  top: 0,
  transform: "translate(-50%, -50%)",
  fontFamily: "monospace",
  fontSize: 16,
  fontWeight: 800,
  lineHeight: 1,
  whiteSpace: "pre",
  userSelect: "none",
};

/**
 * 키 입력마다 1회성으로 발동. 부모는 triggerId를 key로 주어 매 입력마다 재마운트한다.
 * @param {import("../types.js").TypingEffectProps} props
 */
const Glitch = ({ triggerId, position, char }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [triggerId]);

  if (!visible) return null;

  // 공백/개행/미지정이면 글리프가 안 보이므로 블록 문자로 폴백
  // (미리보기 카드처럼 char 가 없는 경우 포함).
  const glyph = char && char.trim() ? char : "█";

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: position?.x ?? 0, top: position?.y ?? 0 }}
    >
      <style>{`
        @keyframes gl-jit-r {
          0%   { transform: translate(-50%,-50%) translate(-3px, 1px); }
          25%  { transform: translate(-50%,-50%) translate(3px, -2px); }
          50%  { transform: translate(-50%,-50%) translate(-2px, 2px); }
          75%  { transform: translate(-50%,-50%) translate(2px, 0px); }
          100% { transform: translate(-50%,-50%) translate(-1px, -1px); }
        }
        @keyframes gl-jit-b {
          0%   { transform: translate(-50%,-50%) translate(3px, -1px); }
          25%  { transform: translate(-50%,-50%) translate(-3px, 2px); }
          50%  { transform: translate(-50%,-50%) translate(2px, -2px); }
          75%  { transform: translate(-50%,-50%) translate(-2px, 0px); }
          100% { transform: translate(-50%,-50%) translate(1px, 1px); }
        }
        @keyframes gl-slice {
          0%   { clip-path: inset(0 0 0 0); }
          20%  { clip-path: inset(58% 0 18% 0); }
          40%  { clip-path: inset(10% 0 70% 0); }
          60%  { clip-path: inset(40% 0 35% 0); }
          80%  { clip-path: inset(0 0 0 0); }
          100% { clip-path: inset(0 0 0 0); }
        }
        @keyframes gl-flick {
          0%   { opacity: 0; }
          10%  { opacity: 1; }
          45%  { opacity: 0.55; }
          70%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>

      <span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          animation: `gl-flick ${LIFETIME_MS}ms steps(7, end) forwards`,
        }}
      >
        {/* 빨강 채널 — 좌상으로 흔들림 */}
        <span
          style={{
            ...baseGlyph,
            color: "#F87171",
            mixBlendMode: "screen",
            animation: `gl-jit-r ${LIFETIME_MS}ms steps(5) infinite`,
          }}
        >
          {glyph}
        </span>
        {/* 파랑 채널 — 우하로 반대 흔들림 */}
        <span
          style={{
            ...baseGlyph,
            color: "#38BDF8",
            mixBlendMode: "screen",
            animation: `gl-jit-b ${LIFETIME_MS}ms steps(5) infinite`,
          }}
        >
          {glyph}
        </span>
        {/* 본체(흰색) — 가로로 찢기는 슬라이스 노이즈 */}
        <span
          style={{
            ...baseGlyph,
            color: "#E5E7EB",
            animation: `gl-slice ${LIFETIME_MS}ms steps(5) infinite`,
          }}
        >
          {glyph}
        </span>
      </span>
    </span>
  );
};

export default Glitch;

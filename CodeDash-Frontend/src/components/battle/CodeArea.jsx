// CodeDash Battle - 코드 영역 (char별 렌더링)
// 원본: codedash_battle_demo_7.html (renderCode 2211~2229, .code-area CSS 416~445, .frozen 430~438)
// 단계 3-B(MVP): correct/current/pending 3가지 상태.
// 단계 3-D-2: isFogged(blur)/isFrozen(❄️ 오버레이) 추가.
// 꾸미기 연동: 장착 폰트(useEquippedFontClass) 적용 + transparent prop
//   (테마 적용 시 배경이 두 번 덮이지 않도록).
// 타이핑 효과 위치 추적용: 글자 span 마다 data-index, 현재 커서 글자에
//   data-caret="true" 마커. 부모(BattleScreen)가 키 입력 시점에 이 마커를
//   DOM 조회해 효과를 커서 위치에 띄운다(추가 prop 없이 비침투적).

import { COLORS } from "./battleColors";
import { useEquippedFontClass } from "../../hooks/cosmetics";

const COLORS_CHAR = {
  correct: "#4ade80",  // 초록 — 이미 타이핑한 글자
  current: "#fde68a",  // 노랑 — 다음 칠 글자 (밑줄)
  pending: "#64748b",  // 회색 — 아직 안 친 글자
};

const CodeArea = ({
  code,
  cursor,
  isFogged = false,
  isFrozen = false,
  transparent = false,
}) => {
  const fontClass = useEquippedFontClass();

  return (
    <div
      className={[
        "rounded-md p-3.5 whitespace-pre-wrap min-h-[280px] relative",
        fontClass || "font-mono",
      ].join(" ")}
      style={{
        background: transparent ? "transparent" : COLORS.gameSurface,
        fontSize: "20px",
        lineHeight: 1.7,
        wordBreak: "break-all",
        filter: isFogged ? "blur(2.5px)" : undefined,
        transition: "filter 0.2s",
      }}
    >
      {code.split("").map((ch, i) => {
        let color, extra;
        if (i < cursor) {
          color = COLORS_CHAR.correct;
          extra = null;
        } else if (i === cursor) {
          color = COLORS_CHAR.current;
          extra = { fontWeight: 700, borderBottom: `2px solid ${COLORS_CHAR.current}` };
        } else {
          color = COLORS_CHAR.pending;
          extra = null;
        }
        return (
          <span
            key={i}
            data-index={i}
            data-caret={i === cursor ? "true" : undefined}
            style={{ color, ...extra }}
          >
            {ch}
          </span>
        );
      })}
      {isFrozen && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(56, 189, 248, 0.15)",
            backdropFilter: "blur(1px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            fontWeight: 900,
            color: "#38bdf8",
            borderRadius: 6,
            pointerEvents: "none",
          }}
        >
          ❄️ 빙결!
        </div>
      )}
    </div>
  );
};

export default CodeArea;

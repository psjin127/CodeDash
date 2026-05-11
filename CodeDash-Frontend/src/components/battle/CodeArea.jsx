// CodeDash Battle - 코드 영역 (char별 렌더링)
// 원본: codedash_battle_demo_7.html (renderCode 함수 2211~2229줄, .code-area CSS 416~445줄)
// 단계 3-B(MVP): correct/current/pending 3가지 상태만. 디버프 효과(fog/frozen)는 단계 3-D에서 추가.

const COLORS_CHAR = {
  correct: "#4ade80",  // 초록 — 이미 타이핑한 글자
  current: "#fde68a",  // 노랑 — 다음 칠 글자 (밑줄)
  pending: "#64748b",  // 회색 — 아직 안 친 글자
};

const CodeArea = ({ code, cursor }) => {
  return (
    <div
      className="rounded-md p-3.5 font-mono whitespace-pre-wrap min-h-[280px]"
      style={{
        background: "#1e1e1e",
        fontSize: "14px",
        lineHeight: 1.7,
        wordBreak: "break-all",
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
          <span key={i} style={{ color, ...extra }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export default CodeArea;

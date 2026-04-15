import { useEffect, useMemo, useRef } from "react";

const TypingPracticePanel = ({ text, typedText, onChange }) => {
  const textareaRef = useRef(null);
  const currentCharRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    if (currentCharRef.current) {
      currentCharRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
    }
  }, [typedText]);

  // 현재 줄 시작 인덱스
  const getCurrentLineStartIndex = (value) => {
    const lastNewLineIndex = value.lastIndexOf("\n");
    return lastNewLineIndex === -1 ? 0 : lastNewLineIndex + 1;
  };

  // 현재 줄에서 자동 들여쓰기(공백/탭)를 제외한 실제 입력 시작 위치
  const getCurrentEditableStartIndex = (value) => {
    const lineStart = getCurrentLineStartIndex(value);
    let index = lineStart;

    while (index < text.length && (text[index] === " " || text[index] === "\t")) {
      index += 1;
    }

    return index;
  };

  const autoAdvanceLineBreakAndIndent = (value) => {
    let nextValue = value;

    // 줄 끝이면 줄바꿈 자동
    while (nextValue.length < text.length) {
      const nextChar = text[nextValue.length];

      if (nextChar === "\n") {
        nextValue += "\n";
      } else {
        break;
      }
    }

    // 줄 시작이면 들여쓰기 자동
    const isLineStart =
      nextValue.length === 0 || nextValue[nextValue.length - 1] === "\n";

    if (isLineStart) {
      while (nextValue.length < text.length) {
        const nextChar = text[nextValue.length];

        if (nextChar === " " || nextChar === "\t") {
          nextValue += nextChar;
        } else {
          break;
        }
      }
    }

    return nextValue;
  };

  const handleChange = (e) => {
    let value = e.target.value;

    if (value.length > text.length) {
      value = value.slice(0, text.length);
    }

    // 삭제 시: 자동 들여쓰기 이전까지만 잠금
    if (value.length < typedText.length) {
      const editableStart = getCurrentEditableStartIndex(typedText);

      if (value.length < editableStart) {
        return;
      }

      onChange(value);
      return;
    }

    value = autoAdvanceLineBreakAndIndent(value);
    onChange(value);
  };

  const handleKeyDown = (e) => {
    const editableStart = getCurrentEditableStartIndex(typedText);

    // 자동 들여쓰기 영역 이전으로는 Backspace 금지
    if (e.key === "Backspace" && typedText.length <= editableStart) {
      e.preventDefault();
    }
  };

  const getCharStatus = (index, char) => {
    if (index < typedText.length) {
      return typedText[index] === char ? "correct" : "wrong";
    }

    if (index === typedText.length) {
      return "current";
    }

    return "pending";
  };

  const getCharClass = (status) => {
    switch (status) {
      case "correct":
        return "text-emerald-400";
      case "wrong":
        return "text-rose-400";
      case "current":
        return "text-yellow-300 underline";
      default:
        return "text-slate-500";
    }
  };

  const renderedText = useMemo(() => {
    return text.split("").map((char, index) => {
      const status = getCharStatus(index, char);
      const isCurrent = index === typedText.length;

      return (
        <span
          key={index}
          ref={isCurrent ? currentCharRef : null}
          className={`transition-colors ${getCharClass(status)}`}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      );
    });
  }, [text, typedText]);

  return (
    <section
      className="relative h-full rounded-2xl border border-slate-200 bg-slate-900 p-6 shadow-sm"
      onClick={() => textareaRef.current?.focus()}
    >
      <textarea
        ref={textareaRef}
        value={typedText}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        onPaste={(e) => e.preventDefault()}
        className="absolute inset-0 h-full w-full resize-none opacity-0"
      />

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">코드 타이핑 연습</h2>
        <p className="text-xs text-slate-400">
          이전 줄과 자동 들여쓰기는 잠기지만 현재 줄은 수정 가능합니다
        </p>
      </div>

      <div className="codedash-scroll h-[calc(100%-3rem)] overflow-y-auto rounded-xl pr-2">
        <pre className="whitespace-pre-wrap break-words font-mono text-lg leading-8">
          {renderedText}
        </pre>
      </div>
    </section>
  );
};

export default TypingPracticePanel;
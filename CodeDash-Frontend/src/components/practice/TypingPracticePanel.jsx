import { useEffect, useMemo, useRef } from "react";

const KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "default",
  "const",
  "let",
  "var",
  "return",
  "if",
  "else",
  "for",
  "while",
  "function",
  "async",
  "await",
  "try",
  "catch",
  "switch",
  "case",
  "break",
  "continue",
  "new",
  "class",
  "extends",
  "true",
  "false",
  "null",
  "undefined",
  "def",
  "self",
  "elif",
  "in",
  "not",
  "and",
  "or",
]);

const normalizeValue = (value) => {
  return (value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .normalize("NFC");
};

const getSyntaxClass = (char, index, source) => {
  const before = source.slice(0, index);

  const lineStart = before.lastIndexOf("\n") + 1;
  const lineEnd =
    source.indexOf("\n", index) === -1
      ? source.length
      : source.indexOf("\n", index);

  const currentLine = source.slice(lineStart, lineEnd);

  const hashCommentIndex = currentLine.indexOf("#");
  const slashCommentIndex = currentLine.indexOf("//");

  let commentIndex = -1;
  if (hashCommentIndex !== -1) {
    commentIndex = hashCommentIndex;
  } else if (slashCommentIndex !== -1) {
    commentIndex = slashCommentIndex;
  }

  if (commentIndex !== -1 && index >= lineStart + commentIndex) {
    return "text-slate-500";
  }

  let singleCount = 0;
  let doubleCount = 0;
  let backtickCount = 0;

  for (let i = 0; i < index; i += 1) {
    if (source[i] === "'" && source[i - 1] !== "\\") singleCount += 1;
    if (source[i] === '"' && source[i - 1] !== "\\") doubleCount += 1;
    if (source[i] === "`" && source[i - 1] !== "\\") backtickCount += 1;
  }

  if (
    singleCount % 2 === 1 ||
    doubleCount % 2 === 1 ||
    backtickCount % 2 === 1
  ) {
    return "text-[#ce9178]";
  }

  if (/[0-9]/.test(char)) return "text-[#b5cea8]";
  if (/[{}[\]();,.<>!=+\-*/%&|:]/.test(char)) return "text-[#d4d4d4]";

  if (/[A-Za-z_]/.test(char)) {
    let start = index;
    let end = index;

    while (start > 0 && /[A-Za-z0-9_]/.test(source[start - 1])) start -= 1;
    while (end < source.length - 1 && /[A-Za-z0-9_]/.test(source[end + 1])) {
      end += 1;
    }

    const word = source.slice(start, end + 1);

    if (KEYWORDS.has(word)) return "text-[#c586c0]";

    const afterWord = source.slice(end + 1).trimStart();
    if (afterWord.startsWith("(")) return "text-[#dcdcaa]";

    return "text-[#9cdcfe]";
  }

  return "text-[#d4d4d4]";
};

const TypingPracticePanel = ({
  text,
  typedText,
  onChange,
  title = "UserProfile.tsx",
}) => {
  const panelRef = useRef(null);
  const currentLineRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const normalizedText = useMemo(() => normalizeValue(text), [text]);
  const normalizedTypedText = useMemo(
    () => normalizeValue(typedText),
    [typedText]
  );

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const currentLine = currentLineRef.current;

    if (!container || !currentLine) return;

    const targetTop =
      currentLine.offsetTop -
      container.clientHeight / 2 +
      currentLine.clientHeight / 2;

    const maxScrollTop = container.scrollHeight - container.clientHeight;
    const nextTop = Math.max(0, Math.min(targetTop, maxScrollTop));

    container.scrollTo({
      top: nextTop,
      behavior: "smooth",
    });
  }, [normalizedTypedText]);

  const focusPanel = () => {
    panelRef.current?.focus();
  };

  const getCurrentLineStartIndex = (value) => {
    const lastNewLineIndex = value.lastIndexOf("\n");
    return lastNewLineIndex === -1 ? 0 : lastNewLineIndex + 1;
  };

  const getCurrentEditableStartIndex = (value) => {
    const lineStart = getCurrentLineStartIndex(value);
    let index = lineStart;

    while (
      index < normalizedText.length &&
      (normalizedText[index] === " " || normalizedText[index] === "\t")
    ) {
      index += 1;
    }

    return index;
  };

  const autoAdvanceLineBreakAndIndent = (value) => {
    let nextValue = value;

    while (nextValue.length < normalizedText.length) {
      const nextChar = normalizedText[nextValue.length];

      if (nextChar === "\n") {
        nextValue += "\n";
      } else {
        break;
      }
    }

    const isLineStart =
      nextValue.length === 0 || nextValue[nextValue.length - 1] === "\n";

    if (isLineStart) {
      while (nextValue.length < normalizedText.length) {
        const nextChar = normalizedText[nextValue.length];

        if (nextChar === " " || nextChar === "\t") {
          nextValue += nextChar;
        } else {
          break;
        }
      }
    }

    return nextValue;
  };

  const appendChar = (char) => {
    let nextValue = normalizedTypedText + char;
    nextValue = autoAdvanceLineBreakAndIndent(nextValue);

    if (nextValue.length > normalizedText.length) {
      nextValue = nextValue.slice(0, normalizedText.length);
    }

    onChange(nextValue);
  };

  const removeChar = () => {
    const editableStart = getCurrentEditableStartIndex(normalizedTypedText);

    if (normalizedTypedText.length <= editableStart) {
      return;
    }

    onChange(normalizedTypedText.slice(0, -1));
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;

    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      removeChar();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      appendChar("\n");
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      appendChar(e.key);
    }
  };

  const getCharStatus = (index, char) => {
    if (index < normalizedTypedText.length) {
      return normalizedTypedText[index] === char ? "correct" : "wrong";
    }

    if (index === normalizedTypedText.length) {
      return "current";
    }

    return "pending";
  };

  const lines = useMemo(() => normalizedText.split("\n"), [normalizedText]);

  const renderedText = useMemo(() => {
    let globalIndex = 0;

    return lines.map((line, lineIdx) => {
      const lineNumber = lineIdx + 1;
      const lineStartIndex = globalIndex;
      const lineEndIndex = globalIndex + line.length;
      const currentIndexInThisLine =
        normalizedTypedText.length >= lineStartIndex &&
        normalizedTypedText.length <= lineEndIndex;

      const spans = line.split("").map((char) => {
        const currentIndex = globalIndex;
        const status = getCharStatus(currentIndex, char);
        globalIndex += 1;

        let finalClass = "";

        if (status === "current") {
          finalClass =
            "relative text-yellow-300 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-yellow-300 after:animate-pulse";
        } else if (status === "wrong") {
          finalClass = "text-rose-400 bg-rose-400/10";
        } else if (status === "pending") {
          finalClass = "text-slate-500";
        } else {
          finalClass = getSyntaxClass(char, currentIndex, normalizedText);
        }

        return (
          <span
            key={currentIndex}
            className={`transition-colors ${finalClass}`}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        );
      });

      if (lineIdx < lines.length - 1) {
        globalIndex += 1;
      }

      return (
        <div
          key={lineIdx}
          ref={currentIndexInThisLine ? currentLineRef : null}
          className={`flex rounded-md ${
            currentIndexInThisLine ? "bg-indigo-400/10" : ""
          }`}
        >
          <div className="w-10 shrink-0 select-none text-right text-sm text-slate-600">
            {lineNumber}
          </div>
          <div className="pl-6 whitespace-pre-wrap break-all">{spans}</div>
        </div>
      );
    });
  }, [normalizedText, normalizedTypedText, lines]);

  return (
    <div className="group relative">
      <div className="flex items-center justify-between rounded-t-2xl bg-[#1e1e1e] px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <div className="h-3 w-3 rounded-full bg-[#ff5f56]" />
            <div className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
            <div className="h-3 w-3 rounded-full bg-[#27c93f]" />
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#2d2d2d] px-4 py-1.5">
            <span className="text-[16px] text-[#4ea6ea]">TS</span>
            <span className="font-mono text-xs text-slate-300">{title}</span>
            <span className="text-[14px] text-slate-500">×</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            {title}
          </span>
        </div>
      </div>

      <section
        ref={panelRef}
        tabIndex={0}
        onClick={focusPanel}
        onKeyDown={handleKeyDown}
        className="relative cursor-text rounded-b-2xl bg-[#1e1e1e] outline-none shadow-[0_0_20px_rgba(0,88,190,0.05)] focus:ring-2 focus:ring-blue-500/40"
      >
        <div
          ref={scrollContainerRef}
          className="codedash-scroll max-h-[520px] overflow-y-auto p-8 font-mono text-lg leading-8"
        >
          <div className="mb-4 text-xs tracking-widest text-slate-500">
            패널을 클릭한 뒤 바로 타이핑하세요
          </div>
          <div className="space-y-1">{renderedText}</div>
        </div>
      </section>
    </div>
  );
};

export default TypingPracticePanel;
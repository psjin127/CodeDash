import { useEffect, useMemo, useRef, useState } from "react";
import {
  useEquippedFontClass,
  useEquippedTypingEffect,
  useEquippedSoundId,
} from "../../hooks/cosmetics";
import { soundManager } from "../../utils/soundManager";

const MAX_CONCURRENT_EFFECTS = 5;
const EFFECT_LIFETIME_MS = 800;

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
  "public",
  "static",
  "void",
  "int",
  "String",
  "System",
  "out",
  "println",
]);

const normalizeValue = (value) => {
  return (value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .normalize("NFC");
};

const toChars = (value) => {
  return Array.from(normalizeValue(value));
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
  transparent = false,
}) => {
  const inputRef = useRef(null);
  const currentLineRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [isComposing, setIsComposing] = useState(false);

  const fontClass = useEquippedFontClass();
  const TypingEffect = useEquippedTypingEffect();
  const soundPackId = useEquippedSoundId();

  const [effects, setEffects] = useState([]);
  const effectIdRef = useRef(0);
  const overlayRef = useRef(null);
  const effectTimeoutsRef = useRef([]);
  const prevTypedLengthRef = useRef(0);
  const isComposingRef = useRef(false);

  const normalizedText = useMemo(() => normalizeValue(text), [text]);
  const normalizedTypedText = useMemo(
    () => normalizeValue(typedText),
    [typedText]
  );

  const targetChars = useMemo(() => toChars(normalizedText), [normalizedText]);
  const typedChars = useMemo(
    () => toChars(normalizedTypedText),
    [normalizedTypedText]
  );

  const typedLength = typedChars.length;
  const targetLength = targetChars.length;

  useEffect(() => {
    inputRef.current?.focus();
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

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const getCurrentLineStartIndex = (value) => {
    const chars = toChars(value);
    const lastNewLineIndex = chars.lastIndexOf("\n");

    return lastNewLineIndex === -1 ? 0 : lastNewLineIndex + 1;
  };

  const getCurrentEditableStartIndex = (value) => {
    const chars = targetChars;
    const lineStart = getCurrentLineStartIndex(value);
    let index = lineStart;

    while (
      index < chars.length &&
      (chars[index] === " " || chars[index] === "\t")
    ) {
      index += 1;
    }

    return index;
  };

  const limitToTargetLength = (value) => {
    const chars = toChars(value);

    if (chars.length <= targetLength) {
      return chars.join("");
    }

    return chars.slice(0, targetLength).join("");
  };

  const autoAdvanceLineBreakAndIndent = (value) => {
    const nextChars = toChars(value);

    while (nextChars.length < targetChars.length) {
      const nextChar = targetChars[nextChars.length];

      if (nextChar === "\n") {
        nextChars.push("\n");
      } else {
        break;
      }
    }

    const isLineStart =
      nextChars.length === 0 || nextChars[nextChars.length - 1] === "\n";

    if (isLineStart) {
      while (nextChars.length < targetChars.length) {
        const nextChar = targetChars[nextChars.length];

        if (nextChar === " " || nextChar === "\t") {
          nextChars.push(nextChar);
        } else {
          break;
        }
      }
    }

    return limitToTargetLength(nextChars.join(""));
  };

  const removeChar = () => {
    const editableStart = getCurrentEditableStartIndex(normalizedTypedText);
    const currentChars = toChars(normalizedTypedText);

    if (currentChars.length <= editableStart) {
      return;
    }

    const nextValue = currentChars.slice(0, -1).join("");
    onChange(nextValue);
  };

  const handleChange = (e) => {
    const rawValue = normalizeValue(e.target.value);
    let nextValue = limitToTargetLength(rawValue);

    if (!isComposing) {
      nextValue = autoAdvanceLineBreakAndIndent(nextValue);
    }

    onChange(nextValue);
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
    isComposingRef.current = true;
  };

  const handleCompositionEnd = (e) => {
    setIsComposing(false);
    isComposingRef.current = false;

    const rawValue = normalizeValue(e.currentTarget.value);
    const nextValue = autoAdvanceLineBreakAndIndent(limitToTargetLength(rawValue));

    onChange(nextValue);
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing || isComposing) {
      return;
    }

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
  };

  // 꾸미기: 정타 1회당 효과 1회 + 사운드 1회. 백스페이스/오타/리피트는 트리거 X.
  // typedLength 가 prev 보다 늘었고, 새로 추가된 마지막 글자가 target 과 일치할 때만.
  // 자동 들여쓰기로 여러 글자가 한 번에 늘어나도 마지막 한 글자에만 1회 트리거.
  // composition(한글 조합) 중에는 안전하게 막아둔다.
  useEffect(() => {
    const prev = prevTypedLengthRef.current;
    const curr = typedChars.length;
    prevTypedLengthRef.current = curr;

    if (curr <= prev) return;
    if (isComposingRef.current) return;

    const lastIndex = curr - 1;
    if (lastIndex < 0) return;
    if (targetChars[lastIndex] === undefined) return;
    if (typedChars[lastIndex] !== targetChars[lastIndex]) return;

    if (soundPackId) {
      soundManager.play(soundPackId);
    }

    if (TypingEffect) {
      const id = ++effectIdRef.current;
      const overlay = overlayRef.current;
      const container = scrollContainerRef.current;
      let x = 0;
      let y = 0;

      if (overlay && container) {
        const orc = overlay.getBoundingClientRect();
        let caretEl = container.querySelector('[data-caret="true"]');

        if (!caretEl) {
          const chars = container.querySelectorAll("[data-index]");
          caretEl = chars[chars.length - 1] || null;
        }

        if (caretEl) {
          const cr = caretEl.getBoundingClientRect();
          x = cr.left - orc.left + cr.width / 2;
          y = cr.top - orc.top + cr.height / 2;
        } else {
          x = orc.width / 2;
          y = orc.height / 2;
        }
      }

      const char = targetChars[lastIndex];

      setEffects((prevEffects) => {
        const trimmed =
          prevEffects.length >= MAX_CONCURRENT_EFFECTS
            ? prevEffects.slice(-(MAX_CONCURRENT_EFFECTS - 1))
            : prevEffects;

        return [...trimmed, { id, x, y, char }];
      });

      const timer = setTimeout(() => {
        setEffects((p) => p.filter((e) => e.id !== id));
      }, EFFECT_LIFETIME_MS);

      effectTimeoutsRef.current.push(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typedChars.length]);

  useEffect(() => {
    const timeouts = effectTimeoutsRef.current;
    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const getCharStatus = (index, char) => {
    if (index < typedChars.length) {
      return typedChars[index] === char ? "correct" : "wrong";
    }

    if (index === typedChars.length) {
      return "current";
    }

    return "pending";
  };

  const lines = useMemo(() => normalizedText.split("\n"), [normalizedText]);

  const renderedText = useMemo(() => {
    let globalIndex = 0;

    return lines.map((line, lineIdx) => {
      const lineNumber = lineIdx + 1;
      const lineChars = Array.from(line);

      const lineStartIndex = globalIndex;
      const lineEndIndex = globalIndex + lineChars.length;

      const currentIndexInThisLine =
        typedLength >= lineStartIndex && typedLength <= lineEndIndex;

      const spans = lineChars.map((char) => {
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
            data-index={currentIndex}
            data-caret={status === "current" ? "true" : undefined}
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
  }, [
    lines,
    normalizedText,
    typedChars,
    typedLength,
  ]);

  return (
    <div className="group relative">
      <div
        className={[
          "flex items-center justify-between rounded-t-2xl px-4 py-3",
          transparent ? "bg-[#1e1e1e]/90" : "bg-[#1e1e1e]",
        ].join(" ")}
      >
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
        onClick={focusInput}
        className={[
          "relative cursor-text rounded-b-2xl outline-none shadow-[0_0_20px_rgba(0,88,190,0.05)] focus-within:ring-2 focus-within:ring-blue-500/40",
          transparent ? "bg-[#1e1e1e]/60" : "bg-[#1e1e1e]",
        ].join(" ")}
      >
        <textarea
          ref={inputRef}
          value={normalizedTypedText}
          onChange={handleChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onKeyDown={handleKeyDown}
          className="absolute inset-0 z-10 h-full w-full resize-none bg-transparent text-transparent caret-transparent opacity-0 outline-none"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
        />

        <div
          ref={scrollContainerRef}
          className={[
            "codedash-scroll max-h-[520px] overflow-y-auto p-8 text-lg leading-8",
            fontClass || "font-mono",
          ].join(" ")}
        >
          <div className="mb-4 text-xs tracking-widest text-slate-500">
            패널을 클릭한 뒤 바로 타이핑하세요
          </div>

          <div className="mb-3 text-xs text-slate-600">
            {typedLength} / {targetLength}
          </div>

          <div className="space-y-1">{renderedText}</div>
        </div>
      </section>

      {TypingEffect && (
        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0 z-50"
        >
          {effects.map((e) => (
            <div
              key={e.id}
              className="absolute"
              style={{
                left: e.x,
                top: e.y,
                transform: "translate(-50%, -50%)",
              }}
            >
              {/* TypingEffect 는 훅 반환값이라 static-components 규칙 비대상 */}
              <TypingEffect
                triggerId={e.id}
                position={{ x: 0, y: 0 }}
                char={e.char}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TypingPracticePanel;
const normalizeValue = (value) => {
  return (value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .normalize("NFC");
};

const toChars = (value) => {
  return Array.from(normalizeValue(value));
};

export const calculateTypingMetrics = ({
  originalText,
  typedText,
  startTime,
}) => {
  const original = normalizeValue(originalText);
  const typed = normalizeValue(typedText);

  const originalChars = toChars(original);
  const typedChars = toChars(typed);

  let correctChars = 0;

  for (let i = 0; i < typedChars.length; i += 1) {
    if (typedChars[i] === originalChars[i]) {
      correctChars += 1;
    }
  }

  const now = Date.now();
  const elapsedMs = startTime ? now - startTime : 0;
  const elapsedSeconds = elapsedMs > 0 ? Math.floor(elapsedMs / 1000) : 0;
  const elapsedMinutes = elapsedMs > 0 ? elapsedMs / 1000 / 60 : 0;

  const totalTypedChars = typedChars.length;
  const totalOriginalChars = originalChars.length;

  const mistakeCount = Math.max(totalTypedChars - correctChars, 0);

  const accuracy =
    totalTypedChars > 0 ? (correctChars / totalTypedChars) * 100 : 100;

  const wpm =
    elapsedMinutes > 0 ? Math.round(correctChars / elapsedMinutes) : 0;

  const progress =
    totalOriginalChars > 0
      ? (totalTypedChars / totalOriginalChars) * 100
      : 0;

  return {
    correctChars,
    totalChars: totalTypedChars,
    mistakeCount,
    accuracy: Number(accuracy.toFixed(2)),
    wpm: Math.round(wpm),
    progress: Number(Math.min(progress, 100).toFixed(2)),
    duration: elapsedSeconds,
  };
};
export const calculateTypingMetrics = ({ originalText, typedText, startTime }) => {
  const original = originalText || "";
  const typed = typedText || "";

  let correctChars = 0;
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === original[i]) {
      correctChars += 1;
    }
  }

  const now = Date.now();
  const elapsedMs = startTime ? now - startTime : 0;
  const elapsedSeconds = elapsedMs > 0 ? Math.floor(elapsedMs / 1000) : 0;
  const elapsedMinutes = elapsedMs > 0 ? elapsedMs / 1000 / 60 : 0;

  const accuracy = typed.length > 0 ? (correctChars / typed.length) * 100 : 100;
  const wpm = elapsedMinutes > 0 ? Math.round(correctChars / elapsedMinutes) : 0;
  const progress = original.length > 0 ? (typed.length / original.length) * 100 : 0;

  return {
    correctChars,
    totalChars: typed.length,
    mistakeCount: Math.max(typed.length - correctChars, 0),
    accuracy: Number(accuracy.toFixed(2)),
    wpm: Math.round(wpm),
    progress: Number(Math.min(progress, 100).toFixed(2)),
    duration: elapsedSeconds,
  };
};
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getTextDetail } from "../api/practiceApi";
import { createRecord } from "../api/recordApi";
import { calculateTypingMetrics } from "../utils/typingMetrics";
import TimerDisplay from "../components/practice/TimerDisplay";
import AccuracyDisplay from "../components/practice/AccuracyDisplay";
import SpeedDisplay from "../components/practice/SpeedDisplay";
import TypingPracticePanel from "../components/practice/TypingPracticePanel";
import LiveTokenExplainer from "../components/practice/LiveTokenExplainer";
import Button from "../components/common/Button";
import ResultModal from "../components/result/ResultModal";
import { explainRecord } from "../api/aiApi";
import { useEquippedTheme } from "../hooks/cosmetics";
import EquippedProfileIcon from "../components/common/EquippedProfileIcon";
import { useAuth } from "../contexts/AuthContext";

const normalizeText = (value) => {
  return (value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .normalize("NFC");
};

const getTextLength = (value) => {
  return Array.from(normalizeText(value)).length;
};

const PracticePage = () => {
  const { textId } = useParams();

  const Theme = useEquippedTheme();
  const { user } = useAuth();

  const practiceViewportRef = useRef(null);
  const isBodyLockedRef = useRef(false);

  const [text, setText] = useState(null);
  const [typedText, setTypedText] = useState("");
  const [startTime, setStartTime] = useState(null);

  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [savedRecordId, setSavedRecordId] = useState(null);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [resultError, setResultError] = useState("");
  const [hasSubmittedResult, setHasSubmittedResult] = useState(false);

  useEffect(() => {
    const fetchText = async () => {
      try {
        const data = await getTextDetail(textId);
        setText(data);
      } catch (error) {
        console.error("문제 조회 실패:", error);
        alert("문제를 불러오지 못했습니다.");
      }
    };

    fetchText();
  }, [textId]);

  const normalizedContent = useMemo(() => {
    return normalizeText(text?.content || "");
  }, [text]);

  const normalizedTypedText = useMemo(() => {
    return normalizeText(typedText);
  }, [typedText]);

  const typedLength = useMemo(() => {
    return getTextLength(normalizedTypedText);
  }, [normalizedTypedText]);

  const targetLength = useMemo(() => {
    return getTextLength(normalizedContent);
  }, [normalizedContent]);

  const isTyping = typedLength > 0;
  const isCompleted = targetLength > 0 && typedLength >= targetLength;

  const resetBodyScroll = () => {
    const storedY = Number(document.body.dataset.scrollY || "0");

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";

    if (document.body.dataset.scrollY) {
      window.scrollTo(0, storedY);
    }

    delete document.body.dataset.scrollY;
    isBodyLockedRef.current = false;
  };

  useEffect(() => {
    const shouldLock = isTyping && !isCompleted;

    if (!shouldLock) {
      if (isBodyLockedRef.current) {
        resetBodyScroll();
      }
      return;
    }

    if (isBodyLockedRef.current) return;

    const target = practiceViewportRef.current;

    if (target) {
      const headerOffset = 24;
      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "auto",
      });
    }

    requestAnimationFrame(() => {
      const scrollY = window.scrollY;

      document.body.dataset.scrollY = String(scrollY);

      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      isBodyLockedRef.current = true;
    });

    return () => {
      if (isBodyLockedRef.current) {
        resetBodyScroll();
      }
    };
  }, [isTyping, isCompleted]);

  const metrics = useMemo(() => {
    return calculateTypingMetrics({
      originalText: normalizedContent,
      typedText: normalizedTypedText,
      startTime,
    });
  }, [normalizedContent, normalizedTypedText, startTime]);

  const totalLines = useMemo(() => {
    return normalizedContent ? normalizedContent.split("\n").length : 0;
  }, [normalizedContent]);

  const completedLines = useMemo(() => {
    if (!normalizedTypedText) return 0;
    return Math.max(0, normalizedTypedText.split("\n").length - 1);
  }, [normalizedTypedText]);

  const handleTypingChange = (value) => {
    const nextValue = normalizeText(value);

    if (!startTime && getTextLength(nextValue) > 0) {
      setStartTime(Date.now());
    }

    setTypedText(nextValue);
  };

  const handlePracticeComplete = async () => {
    if (!text) return;
    if (!startTime || typedLength === 0) return;
    if (hasSubmittedResult) return;

    setHasSubmittedResult(true);
    setResultError("");
    setAiExplanation(null);
    setSavedRecordId(null);

    const finalResult = {
      typing_speed: metrics.wpm,
      accuracy: metrics.accuracy,
      duration: metrics.duration,
      total_chars: metrics.totalChars,
      correct_chars: metrics.correctChars,
      mistake_count: metrics.mistakeCount,
    };

    setResultData(finalResult);
    setIsResultModalOpen(true);
    setIsSavingRecord(true);
    setIsLoadingAI(false);

    try {
      const payload = {
        text_id: Number(textId),
        typing_speed: finalResult.typing_speed,
        accuracy: finalResult.accuracy,
        duration: finalResult.duration,
        total_chars: finalResult.total_chars,
        correct_chars: finalResult.correct_chars,
        mistake_count: finalResult.mistake_count,
      };

      const record = await createRecord(payload);

      setSavedRecordId(record.id);
      setIsSavingRecord(false);
      setIsLoadingAI(true);

      const explanation = await explainRecord(record.id);

      setAiExplanation(explanation);
      setIsLoadingAI(false);
    } catch (error) {
      console.error("결과 저장 또는 AI 해설 실패:", error);
      setIsSavingRecord(false);
      setIsLoadingAI(false);
      setResultError(
        "결과 저장 또는 AI 코드 해설을 불러오는 중 오류가 발생했습니다."
      );
    }
  };

  useEffect(() => {
    if (isCompleted && !hasSubmittedResult) {
      handlePracticeComplete();
    }
  }, [isCompleted, hasSubmittedResult]);

  const handleRestart = () => {
    setTypedText("");
    setStartTime(null);

    setIsResultModalOpen(false);
    setResultData(null);
    setSavedRecordId(null);
    setAiExplanation(null);
    setIsSavingRecord(false);
    setIsLoadingAI(false);
    setResultError("");
    setHasSubmittedResult(false);

    resetBodyScroll();
  };

  const handleCloseResultModal = () => {
    setIsResultModalOpen(false);
  };

  if (!text) {
    return (
      <MainLayout>
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          문제를 불러오는 중...
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-[1400px] pt-24">
        <section className="mb-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                <EquippedProfileIcon
                  name={user?.nickname || user?.username || "?"}
                  size={28}
                  className="rounded-full"
                />
                <span className="text-sm font-bold text-slate-700">
                  {user?.nickname || user?.username || "사용자"}
                </span>
              </div>

              <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-slate-900">
                실시간 타자 에디터
              </h1>
              <p className="flex items-center gap-2 text-slate-600">
                <span className="scale-75 text-blue-700">●</span>
                <span className="truncate">현재 연습 중: {text.title}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-slate-700">Progress</span>
                <span className="font-bold text-slate-900">
                  {Math.round(metrics.progress)}%
                </span>
              </div>

              <div className="text-xs font-semibold text-blue-700">
                {completedLines} / {totalLines} Lines
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-700 to-indigo-600 transition-all duration-300"
                style={{ width: `${Math.min(metrics.progress, 100)}%` }}
              />
            </div>
          </div>
        </section>

        <section
          ref={practiceViewportRef}
          className="grid h-[calc(100vh-150px)] min-h-[680px] grid-rows-[minmax(0,1fr)_minmax(190px,240px)] gap-5 overflow-hidden"
        >
          <section className="grid min-h-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_220px]">
            <div className="min-h-0 min-w-0 overflow-hidden">
              {Theme ? (
                <div className="relative h-full overflow-hidden rounded-2xl">
                  <div className="absolute inset-0">
                    {/* registry 동적 디스패치(꾸미기) — 모듈 상단 정의 안정 컴포넌트 */}
                    {/* eslint-disable-next-line react-hooks/static-components */}
                    <Theme>
                      <div className="h-full w-full" />
                    </Theme>
                  </div>
                  <div className="relative z-10 h-full">
                    <TypingPracticePanel
                      text={normalizedContent}
                      typedText={normalizedTypedText}
                      onChange={handleTypingChange}
                      title={text.title}
                      transparent
                    />
                  </div>
                </div>
              ) : (
                <div className="h-full overflow-hidden">
                  <TypingPracticePanel
                    text={normalizedContent}
                    typedText={normalizedTypedText}
                    onChange={handleTypingChange}
                    title={text.title}
                  />
                </div>
              )}
            </div>

            <aside className="flex min-h-0 flex-col gap-4 overflow-hidden">
              <SpeedDisplay wpm={metrics.wpm} />
              <AccuracyDisplay accuracy={metrics.accuracy} />
              <TimerDisplay seconds={metrics.duration} />

              <Button
                variant="secondary"
                className="w-full rounded-xl px-5 py-3 text-sm font-semibold"
                onClick={handleRestart}
              >
                다시 시작
              </Button>
            </aside>
          </section>

          <div className="min-h-0 overflow-y-auto rounded-3xl">
            <LiveTokenExplainer
              text={normalizedContent}
              typedText={normalizedTypedText}
              language={text.language}
            />
          </div>
        </section>

        <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-blue-100 bg-blue-50/60 p-8">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-blue-700">
              <span>💡</span>
              오늘의 코딩 팁
            </h3>

            <p className="mb-4 leading-relaxed text-slate-600">
              {text?.type === "symbol" ? (
                <>
                  현재{" "}
                  <span className="font-bold text-slate-900">
                    특수기호 집중 훈련
                  </span>{" "}
                  모드입니다. 알파벳 없이 코딩에 필수적인 기호들만
                  배치되었습니다. 손가락의 위치를 정확히 익히는 데
                  집중하세요!
                </>
              ) : (
                <>
                  현재 연습 중인 코드는{" "}
                  <span className="font-bold text-slate-900">
                    {text.language}
                  </span>{" "}
                  기반 문제입니다. 반복되는 구조와 괄호, 대소문자 위치를
                  눈으로만 보지 말고 손의 리듬으로 익히는 데 집중해 보세요.
                </>
              )}
            </p>

            <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
              <span>⌨</span>
              <span>현재 입력해야 하는 글자는 노란색으로 표시됩니다.</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 rounded-3xl bg-slate-100 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-200 text-indigo-700">
                ⏱
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900">현재 기록</h4>
                <p className="text-sm text-slate-600">
                  속도 {metrics.wpm}, 정확도 {metrics.accuracy}%로 진행
                  중입니다.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-100 p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-200 text-amber-700">
                    🏆
                  </div>

                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900">현재 상태</h4>
                    <p className="text-sm text-slate-600">
                      정확 입력 {metrics.correctChars}자 / 오타{" "}
                      {metrics.mistakeCount}자
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      입력을 끝까지 완료하면 결과가 자동으로 저장됩니다.
                    </p>
                  </div>
                </div>

                <Button
                  className="w-full rounded-xl px-5 py-3 text-sm sm:w-auto"
                  onClick={handlePracticeComplete}
                  disabled={isSavingRecord || hasSubmittedResult}
                >
                  {isSavingRecord ? "저장 중..." : "결과 저장"}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <ResultModal
        isOpen={isResultModalOpen}
        onClose={handleCloseResultModal}
        onRetry={handleRestart}
        resultData={resultData}
        savedRecordId={savedRecordId}
        aiExplanation={aiExplanation}
        isSavingRecord={isSavingRecord}
        isLoadingAI={isLoadingAI}
        error={resultError}
      />
    </MainLayout>
  );
};

export default PracticePage;
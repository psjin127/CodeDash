import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getTextDetail } from "../api/practiceApi";
import { createRecord } from "../api/recordApi";
import { calculateTypingMetrics } from "../utils/typingMetrics";
import TimerDisplay from "../components/practice/TimerDisplay";
import AccuracyDisplay from "../components/practice/AccuracyDisplay";
import SpeedDisplay from "../components/practice/SpeedDisplay";
import TypingPracticePanel from "../components/practice/TypingPracticePanel";
import Button from "../components/common/Button";
import ResultModal from "../components/result/ResultModal";
import { explainRecord } from "../api/aiApi";

const normalizeText = (value) => {
  return (value || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
};

const PracticePage = () => {
  const { textId } = useParams();
  const navigate = useNavigate();

  const [text, setText] = useState(null);
  const [typedText, setTypedText] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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

  const isTyping = typedText.length > 0;
  const isCompleted = normalizedContent
    ? typedText.length >= normalizedContent.length
    : false;

  // PracticePage에서만 스크롤 잠금
  useEffect(() => {
    const shouldLock = isTyping && !isCompleted;

    if (shouldLock) {
      const scrollY = window.scrollY;
      document.body.dataset.scrollY = String(scrollY);

      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
    } else {
      const storedY = Number(document.body.dataset.scrollY || "0");

      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";

      window.scrollTo(0, storedY);
    }

    return () => {
      const storedY = Number(document.body.dataset.scrollY || "0");

      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";

      if (document.body.dataset.scrollY) {
        window.scrollTo(0, storedY);
      }
    };
  }, [isTyping, isCompleted]);

  const metrics = useMemo(() => {
    return calculateTypingMetrics({
      originalText: normalizedContent,
      typedText,
      startTime,
    });
  }, [normalizedContent, typedText, startTime]);

  const totalLines = useMemo(() => {
    return normalizedContent.split("\n").length;
  }, [normalizedContent]);

  const completedLines = useMemo(() => {
    return Math.max(0, typedText.split("\n").length - 1);
  }, [typedText]);

  const handleTypingChange = (value) => {
    if (!startTime && value.length > 0) {
      setStartTime(Date.now());
    }
    setTypedText(value);
  };

  const t handlePracticeComplete = async () => {
if (!text) return;
if (!startTime || typedText.length === 0) return;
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
setResultError("결과 저장 또는 AI 코드 해설을 불러오는 중 오류가 발생했습니다.");
}
};

  const handleRestart = () => {
    setTypedText("");
    setStartTime(null);

    const storedY = Number(document.body.dataset.scrollY || "0");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
    window.scrollTo(0, storedY);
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
        {/* 상단 헤더 */}
        <section className="mb-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-slate-900">
                실시간 타자 에디터
              </h1>
              <p className="flex items-center gap-2 text-slate-600">
                <span className="scale-75 text-blue-700">●</span>
                <span className="truncate">현재 연습 중: {text.title}</span>
              </p>
            </div>

            <div className="shrink-0">
              <Button
                variant="secondary"
                className="w-auto rounded-xl px-5 py-2.5 text-sm font-semibold"
                onClick={handleRestart}
              >
                다시 시작
              </Button>
            </div>
          </div>

          {/* 얇고 긴 프로그래스 바 */}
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

        {/* 메인 영역 */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0">
            <TypingPracticePanel
              text={normalizedContent}
              typedText={typedText}
              onChange={handleTypingChange}
              title={text.title}
            />
          </div>

          <aside className="flex flex-col gap-4">
            <SpeedDisplay wpm={metrics.wpm} />
            <AccuracyDisplay accuracy={metrics.accuracy} />
            <TimerDisplay seconds={metrics.duration} />
          </aside>
        </section>

        {/* 하단 보조 정보 */}
        <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-blue-100 bg-blue-50/60 p-8">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-blue-700">
              <span>💡</span>
              오늘의 코딩 팁
            </h3>

            <p className="mb-4 leading-relaxed text-slate-600">
              현재 연습 중인 코드는{" "}
              <span className="font-bold text-slate-900">{text.language}</span>{" "}
              기반 문제입니다. 반복되는 구조와 괄호, 대소문자 위치를 눈으로만
              보지 말고 손의 리듬으로 익히는 데 집중해 보세요.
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
                  속도 {metrics.wpm}, 정확도 {metrics.accuracy}%로 진행 중입니다.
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
                      정확 입력 {metrics.correctChars}자 / 오타 {metrics.mistakeCount}자
                    </p>
                  </div>
                </div>

                <Button
                  className="w-full rounded-xl px-5 py-3 text-sm sm:w-auto"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "저장 중..." : "결과 저장"}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
};

export default PracticePage;
const [isResultModalOpen, setIsResultModalOpen] = useState(false);
const [resultData, setResultData] = useState(null);
const [savedRecordId, setSavedRecordId] = useState(null);
const [aiExplanation, setAiExplanation] = useState(null);
const [isSavingRecord, setIsSavingRecord] = useState(false);
const [isLoadingAI, setIsLoadingAI] = useState(false);
const [resultError, setResultError] = useState("");
const [hasSubmittedResult, setHasSubmittedResult] = useState(false)
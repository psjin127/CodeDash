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
import ProgressBar from "../components/practice/ProgressBar";
import Button from "../components/common/Button";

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

  const metrics = useMemo(() => {
    return calculateTypingMetrics({
      originalText: text?.content || "",
      typedText,
      startTime,
    });
  }, [text, typedText, startTime]);

  const handleTypingChange = (value) => {
    if (!startTime && value.length > 0) {
      setStartTime(Date.now());
    }

    setTypedText(value);
  };

  const handleSubmit = async () => {
    if (!text) return;

    if (!startTime || typedText.length === 0) {
      alert("먼저 타이핑을 시작해주세요.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        text_id: Number(textId),
        typing_speed: metrics.wpm,
        accuracy: metrics.accuracy,
        duration: metrics.duration,
        total_chars: metrics.totalChars,
        correct_chars: metrics.correctChars,
        mistake_count: metrics.mistakeCount,
      };

      const record = await createRecord(payload);
      navigate(`/result/${record.id}`);
    } catch (error) {
      console.error("결과 저장 실패:", error);
      alert("결과 저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setTypedText("");
    setStartTime(null);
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">{text.title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          언어: {text.language} / 난이도: {text.difficulty}
        </p>
      </div>

      {/* 페이지 전체 스크롤 제거용 래퍼 */}
      <div className="h-[calc(100vh-180px)] overflow-hidden">
        <div className="grid h-full gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          {/* 왼쪽: 코드 타이핑 패널 */}
          <div className="h-full min-h-0">
            <TypingPracticePanel
              text={text.content}
              typedText={typedText}
              onChange={handleTypingChange}
            />
          </div>

          {/* 오른쪽: 실시간 지표 */}
          <div className="h-full overflow-y-auto pr-1">
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-1">
                <TimerDisplay seconds={metrics.duration} />
                <SpeedDisplay wpm={metrics.wpm} />
                <AccuracyDisplay accuracy={metrics.accuracy} />
              </div>

              <ProgressBar progress={metrics.progress} />

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-semibold text-slate-900">
                  현재 상태
                </h3>

                <div className="space-y-2 text-sm text-slate-600">
                  <p>총 입력 수: {metrics.totalChars}</p>
                  <p>정확 입력 수: {metrics.correctChars}</p>
                  <p>오타 수: {metrics.mistakeCount}</p>
                  <p>전체 코드 길이: {text.content.length}</p>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <Button
                    className="w-full py-3 text-base"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? "저장 중..." : "결과 저장하기"}
                  </Button>

                  <Button
                    className="w-full bg-slate-600 py-3 text-base hover:bg-slate-500"
                    onClick={handleRestart}
                    disabled={submitting}
                  >
                    다시 시작
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default PracticePage;
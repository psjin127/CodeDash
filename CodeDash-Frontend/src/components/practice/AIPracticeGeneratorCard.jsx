import { useState } from "react";

const normalizeGeneratedPractice = (result) => {
  if (!result) return null;
  if (result.id) return result;
  if (result.practice_text) return result.practice_text;
  if (result.practiceText) return result.practiceText;
  if (result.data) return normalizeGeneratedPractice(result.data);
  return result;
};

export default function AIPracticeGeneratorCard({
  selectedLanguage,
  selectedDifficulty,
  recommendation,
  onGenerate,
  onStartPractice,
}) {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [generatedPractice, setGeneratedPractice] = useState(null);

  const handleGenerate = async (mode) => {
    try {
      setIsGenerating(true);
      setError("");
      setGeneratedPractice(null);

      const useRecommendation = mode === "recommendation";

      const language = useRecommendation
        ? recommendation?.language || selectedLanguage
        : selectedLanguage;

      const difficulty = useRecommendation
        ? recommendation?.difficulty || selectedDifficulty
        : selectedDifficulty;

      const result = await onGenerate({
        language,
        difficulty,
        topic: topic.trim() || "사용자 약점 보완",
      });

      const normalized = normalizeGeneratedPractice(result);
      setGeneratedPractice(normalized);
    } catch (err) {
      console.error("AI 코드 생성 실패:", err);
      setError(
        err?.response?.data?.detail ||
          "AI 맞춤형 코드 생성 중 오류가 발생했습니다."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="rounded-[2rem] bg-blue-600 p-8 text-white shadow-xl shadow-blue-200">
      <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-100">
        AI Practice Generator
      </p>

      <h2 className="mt-3 text-3xl font-black">
        AI 맞춤형 코드 생성
      </h2>

      <p className="mt-3 text-sm font-semibold leading-6 text-blue-100">
        사용자의 언어별 정확도와 타자 속도를 분석해 보완이 필요한 언어를 추천하고,
        조건에 맞는 연습 코드를 생성합니다.
      </p>

      {recommendation && (
        <div className="mt-6 rounded-3xl bg-white/15 p-5 backdrop-blur">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-100">
            Recommendation
          </p>

          <h3 className="mt-2 text-xl font-black">
            {recommendation.language} 연습 추천
          </h3>

          <p className="mt-2 text-sm font-semibold leading-6 text-blue-50">
            {recommendation.reason}
          </p>

          <p className="mt-1 text-sm font-semibold leading-6 text-blue-100">
            {recommendation.message}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
              추천 언어: {recommendation.language}
            </span>

            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
              추천 난이도: {recommendation.difficulty}
            </span>

            {recommendation.stats && (
              <>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                  평균 정확도: {recommendation.stats.avgAccuracy}%
                </span>

                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                  평균 WPM: {recommendation.stats.avgWpm}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-3xl bg-white p-5 text-slate-900">
        <label className="text-xs font-black uppercase tracking-widest text-slate-400">
          Topic
        </label>

        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="예: 반복문, 배열, 조건문, 포인터"
          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        />

        <div className="mt-4 grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => handleGenerate("recommendation")}
            disabled={isGenerating}
            className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {isGenerating ? "AI 생성 중..." : "추천 기준으로 생성하기"}
          </button>

          <button
            type="button"
            onClick={() => handleGenerate("selected")}
            disabled={isGenerating}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            현재 선택 조건으로 생성하기
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-500">
          {error}
        </div>
      )}

      {generatedPractice && (
        <div className="mt-6 rounded-3xl bg-white p-5 text-slate-900">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">
                Generated Practice
              </p>

              <h3 className="mt-2 text-xl font-black">
                {generatedPractice.title || "AI 생성 연습문제"}
              </h3>

              <p className="mt-2 text-sm font-semibold text-slate-500">
                {generatedPractice.language} · {generatedPractice.difficulty}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartPractice(generatedPractice.id)}
              disabled={!generatedPractice.id}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              바로 연습하기 →
            </button>
          </div>

          <pre className="mt-5 max-h-[220px] overflow-y-auto rounded-3xl bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-200">
            {generatedPractice.content || "생성된 코드 내용이 없습니다."}
          </pre>
        </div>
      )}
    </section>
  );
}
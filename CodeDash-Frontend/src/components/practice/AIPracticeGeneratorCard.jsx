import { useState } from "react";

const normalizeGeneratedPractice = (result) => {
  if (!result) return null;
  if (result.id) return result;
  if (result.practice_text) return result.practice_text;
  if (result.practiceText) return result.practiceText;
  if (result.data) return normalizeGeneratedPractice(result.data);
  return result;
};

const LANGUAGE_OPTIONS = ["Python", "Java", "C"];
const DIFFICULTY_OPTIONS = ["Easy", "Normal", "Hard"];

export default function AIPracticeGeneratorCard({
  selectedLanguage,
  selectedDifficulty,
  recommendation,
  onGenerate,
  onStartPractice,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState(selectedLanguage || "Python");
  const [difficulty, setDifficulty] = useState(selectedDifficulty || "Normal");
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [generatedPractice, setGeneratedPractice] = useState(null);

  const openModal = () => {
    setLanguage(selectedLanguage || "Python");
    setDifficulty(selectedDifficulty || "Normal");
    setTopic("");
    setGoal("");
    setError("");
    setGeneratedPractice(null);
    setIsOpen(true);
  };

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setError("");
      setGeneratedPractice(null);

      const result = await onGenerate({
        language,
        difficulty,
        topic: `${topic || "사용자 약점 보완"} ${goal ? `/ 목표: ${goal}` : ""}`,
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
    <>
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-600 to-sky-500 p-8 text-white shadow-xl shadow-blue-200">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-100">
              AI Practice Generator
            </p>

            <h2 className="mt-3 text-3xl font-black">
              AI 맞춤형 코드 생성
            </h2>

            <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-blue-100">
              생성하기 버튼을 누르면 언어, 난이도, 주제, 목표를 입력하고
              나만의 연습 코드를 만들 수 있습니다.
            </p>

            {recommendation && (
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                  추천 언어: {recommendation.language}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                  추천 난이도: {recommendation.difficulty}
                </span>
                {recommendation.stats && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                    평균 정확도: {recommendation.stats.avgAccuracy}%
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openModal}
            className="rounded-2xl bg-white px-8 py-4 text-lg font-black text-blue-700 shadow-lg transition hover:scale-[1.03] active:scale-95"
          >
            생성하기 →
          </button>
        </div>
      </section>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] bg-white p-8 shadow-2xl">
            <div className="mb-8 flex items-start justify-between gap-6">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">
                  Generate Custom Practice
                </p>
                <h2 className="mt-2 text-3xl font-black text-slate-900">
                  AI 연습 코드 생성
                </h2>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  필요한 조건을 입력하면 Gemini가 연습용 코드를 생성합니다.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-500 hover:bg-slate-200"
              >
                닫기
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                  언어
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                  {LANGUAGE_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                  난이도
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                  {DIFFICULTY_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                  주제
                </label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="예: 반복문, 배열, 조건문, 포인터"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                  연습 목표
                </label>
                <input
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="예: 정확도 향상, 긴 코드 적응"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-sm font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="mt-8 w-full rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-5 text-lg font-black text-white shadow-xl transition hover:scale-[1.01] active:scale-95 disabled:opacity-60"
            >
              {isGenerating ? "AI 코드 생성 중..." : "AI 코드 생성하기"}
            </button>

            {error && (
              <div className="mt-5 rounded-2xl bg-red-50 px-5 py-4 text-sm font-bold text-red-500">
                {error}
              </div>
            )}

            {generatedPractice && (
              <div className="mt-8 rounded-3xl bg-slate-50 p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">
                      Generated Practice
                    </p>
                    <h3 className="mt-2 text-2xl font-black text-slate-900">
                      {generatedPractice.title || "AI 생성 연습문제"}
                    </h3>
                    <p className="mt-2 text-sm font-bold text-slate-500">
                      {generatedPractice.language} · {generatedPractice.difficulty}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartPractice(generatedPractice.id)}
                    disabled={!generatedPractice.id}
                    className="rounded-2xl bg-slate-950 px-6 py-4 text-sm font-black text-white transition hover:bg-slate-700 disabled:opacity-50"
                  >
                    바로 연습하기 →
                  </button>
                </div>

                <pre className="mt-6 max-h-[260px] overflow-y-auto rounded-3xl bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-200">
                  {generatedPractice.content || "생성된 코드 내용이 없습니다."}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
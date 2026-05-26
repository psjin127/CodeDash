import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/common/Header";
import { getTexts } from "../api/practiceApi";
import { getMyRecords } from "../api/recordApi";
import AIPracticeGeneratorCard from "../components/practice/AIPracticeGeneratorCard";
import { createCustomPractice } from "../api/aiApi";
import { buildAIPracticeRecommendation } from "../utils/aiPracticeRecommendation";

const LANGUAGE_OPTIONS = [
  { key: "python", title: "Python", icon: "🐍", level: "Lv. 3 · 숙련" },
  { key: "java", title: "Java", icon: "☕", level: "Lv. 2 · 초급" },
  { key: "c", title: "C", icon: "C", level: "Lv. 1 · 초급" },
];

const CONTENT_TYPES = [
  { key: "short", label: "짧은 글", icon: "⚡" },
  { key: "long", label: "긴 글 (코드 블록)", icon: "📄" },
  { key: "symbol", label: "특수 기호", icon: "⌨️" },
];

const DIFFICULTY_OPTIONS = ["Easy", "Normal", "Hard"];

const getCodeLineCount = (content) => {
  if (!content) return 0;
  return content.split(/\r?\n/).length;
};

const getPracticeLengthType = (text) => {
  const lineCount = getCodeLineCount(text.content);
  const language = String(text.language || "").toLowerCase();

  if (language === "python") return lineCount <= 10 ? "short" : "long";
  if (language === "c") return lineCount <= 14 ? "short" : "long";
  if (language === "java") return lineCount <= 16 ? "short" : "long";

  return lineCount <= 10 ? "short" : "long";
};

const getPracticeNumber = (title) => {
  const match = String(title || "").match(/(\d+)$/);
  return match ? Number(match[1]) : 999;
};

const sortPracticeTexts = (list) => {
  return [...list].sort((a, b) => {
    const numberA = getPracticeNumber(a.title);
    const numberB = getPracticeNumber(b.title);
    if (numberA !== numberB) return numberA - numberB;
    return String(a.title || "").localeCompare(String(b.title || ""));
  });
};

const isSymbolPractice = (text) => {
  const title = String(text.title || "").toLowerCase();
  return (
    title.includes("특수기호") ||
    title.includes("특수 기호") ||
    title.includes("symbol")
  );
};

const normalizeRecordLanguage = (language) => {
  const value = String(language || "").toLowerCase();
  if (value === "python") return "Python";
  if (value === "java") return "Java";
  if (value === "c") return "C";
  return language;
};

const PracticeListPage = () => {
  const navigate = useNavigate();

  const languageRef = useRef(null);
  const contentRef = useRef(null);
  const difficultyRef = useRef(null);
  const practiceListRef = useRef(null);
  const allProblemRef = useRef(null);
  const aiRef = useRef(null);

  const [selectedLanguage, setSelectedLanguage] = useState("python");
  const [selectedContentType, setSelectedContentType] = useState("long");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Normal");
  const [texts, setTexts] = useState([]);
  const [allTexts, setAllTexts] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAllProblems, setShowAllProblems] = useState(false);

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const aiRecommendation = useMemo(() => {
    return buildAIPracticeRecommendation(myRecords);
  }, [myRecords]);

  const selectedLanguageLabel = useMemo(() => {
    return (
      LANGUAGE_OPTIONS.find((item) => item.key === selectedLanguage)?.title ||
      selectedLanguage
    );
  }, [selectedLanguage]);

  const selectedContentTypeLabel = useMemo(() => {
    return (
      CONTENT_TYPES.find((item) => item.key === selectedContentType)?.label ||
      selectedContentType
    );
  }, [selectedContentType]);

  const totalRecords = myRecords.length;

  const avgWpm = useMemo(() => {
    if (!myRecords.length) return 0;

    const total = myRecords.reduce(
      (sum, record) => sum + Number(record.typing_speed || record.wpm || 0),
      0
    );

    return Math.round(total / myRecords.length);
  }, [myRecords]);

  const avgAccuracy = useMemo(() => {
    if (!myRecords.length) return 0;

    const total = myRecords.reduce(
      (sum, record) => sum + Number(record.accuracy || 0),
      0
    );

    return Number((total / myRecords.length).toFixed(1));
  }, [myRecords]);

  const handleGenerateAIPractice = async ({ language, difficulty, topic }) => {
    return await createCustomPractice({ language, difficulty, topic });
  };

  const handleStartGeneratedPractice = (practiceId) => {
    if (!practiceId) return;
    navigate(`/practice/${practiceId}`);
  };

  useEffect(() => {
    const fetchTextsAndRecords = async () => {
      setLoading(true);

      try {
        const data = await getTexts({
          language: selectedLanguage,
          difficulty:
            selectedContentType === "symbol"
              ? undefined
              : selectedDifficulty.toLowerCase(),
        }); 

        const allData = await getTexts({});
        
        setTexts(Array.isArray(data) ? data : []);
        setAllTexts(Array.isArray(allData) ? allData : []);

        try {
          const records = await getMyRecords();
          const recordList = Array.isArray(records)
            ? records.map((record) => ({
                ...record,
                language: normalizeRecordLanguage(
                  record.language ||
                    record.practice_text?.language ||
                    record.text?.language
                ),
              }))
            : [];

          setMyRecords(recordList);
        } catch {
          setMyRecords([]);
        }
      } catch (error) {
        console.error("문제 목록 조회 실패:", error);
        setTexts([]);
        setMyRecords([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTextsAndRecords();
  }, [selectedLanguage, selectedDifficulty, selectedContentType]);

  const filteredTexts = useMemo(() => {
    if (!Array.isArray(texts)) return [];

    if (selectedContentType === "symbol") {
      return sortPracticeTexts(texts.filter((text) => isSymbolPractice(text)));
    }

    const nonSymbolTexts = texts.filter((text) => !isSymbolPractice(text));

    if (selectedContentType === "short") {
      return sortPracticeTexts(
        nonSymbolTexts.filter((text) => getPracticeLengthType(text) === "short")
      );
    }

    if (selectedContentType === "long") {
      return sortPracticeTexts(
        nonSymbolTexts.filter((text) => getPracticeLengthType(text) === "long")
      );
    }

    return sortPracticeTexts(nonSymbolTexts);
  }, [texts, selectedContentType]);

  const randomRecommendedText = useMemo(() => {
    if (!allTexts.length) return null;

    const todayKey = new Date().toISOString().slice(0, 10);

    const seed = todayKey
      .split("")
      .reduce((sum, char) => sum + char.charCodeAt(0), 0);

    return allTexts[seed % allTexts.length];
  }, [allTexts]);

  const handleStartPractice = () => {
    if (filteredTexts.length === 0) {
      alert("현재 선택한 조건에 맞는 연습 문제가 없습니다.");
      return;
    }

    navigate(`/practice/${filteredTexts[0].id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto flex max-w-[1500px] gap-8 px-6 pb-24 pt-24">
        <aside className="sticky top-24 hidden h-fit w-[240px] shrink-0 flex-col gap-5 lg:flex">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-black">연습 설정</h2>

            {[
              { label: "언어 선택", ref: languageRef },
              { label: "콘텐츠 유형", ref: contentRef },
              { label: "난이도", ref: difficultyRef },
              { label: "추천 문제", ref: practiceListRef },
              { label: "AI 코드 생성", ref: aiRef },
            ].map((item, index) => (
              <button
                key={item.label}
                type="button"
                onClick={() => scrollToSection(item.ref)}
                className={`mb-3 w-full rounded-2xl px-4 py-3 text-left text-sm font-black transition ${
                  index === 0
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-[2rem] bg-gradient-to-b from-blue-700 to-indigo-700 p-6 text-white shadow-xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-100">
              내 실력 요약
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs text-blue-100">평균 WPM</p>
                <h3 className="text-3xl font-black">{avgWpm}</h3>
                <p className="text-xs font-bold text-emerald-300">▲ 15.3%</p>
              </div>

              <div>
                <p className="text-xs text-blue-100">정확도</p>
                <h3 className="text-3xl font-black">{avgAccuracy}%</h3>
                <p className="text-xs font-bold text-emerald-300">▲ 2.1%</p>
              </div>

              <div>
                <p className="text-xs text-blue-100">연습 횟수</p>
                <h3 className="text-3xl font-black">{totalRecords}회</h3>
                <p className="text-xs font-bold text-yellow-300">🔥 계속 기록 중!</p>
              </div>
            </div>
          </div>

          <div className="mb-10 rounded-[2rem] bg-gradient-to-br from-violet-600 to-indigo-600 p-6 text-white shadow-xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-100">
              Mini Game
            </p>
            <h3 className="mt-2 text-2xl font-black">미니게임</h3>
            <p className="mt-2 text-xs text-violet-100">연습하고 보상받자!</p>

            <Link
              to="/battle"
              state={{ initialMode: "NORMAL" }}
              className="mt-5 block rounded-2xl bg-white/20 px-4 py-3 text-center text-sm font-black hover:bg-white/30"
            >
              게임하기 →
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 p-10 text-white shadow-xl">
            <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10 flex items-center justify-between gap-8">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-100">
                  오늘의 추천 연습 ✨
                </p>

                <h1 className="mt-4 text-4xl font-black">
                  {randomRecommendedText
                    ? randomRecommendedText.title
                    : "오늘의 랜덤 추천 문제"}
                </h1>

                <p className="mt-4 text-sm font-semibold text-blue-100">
                  오늘은 이 문제로 가볍게 연습을 시작해보세요.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-black">
                    예상 시간 8분
                  </span>
                  <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-black">
                    예상 성장 +12 WPM
                  </span>
                  <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-black">
                    연결 문제 {filteredTexts.length}개
                  </span>
                </div>
              </div>

              <div className="hidden w-[260px] rounded-[2rem] bg-slate-950/35 p-5 shadow-2xl backdrop-blur md:block">
                <div className="mb-4 flex gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-300" />
                  <span className="h-3 w-3 rounded-full bg-green-400" />
                </div>

                <div className="space-y-2 font-mono text-xs text-blue-100">
                  <p>
                    <span className="text-pink-300">const</span>{" "}
                    <span className="text-cyan-300">practice</span> = {"{"}
                  </p>
                  <p className="pl-4">
                    language:{" "}
                    <span className="text-yellow-300">
                      "{randomRecommendedText?.language || "Python"}"
                    </span>
                    ,
                  </p>
                  <p className="pl-4">
                    type: <span className="text-yellow-300">"오늘의 추천"</span>,
                  </p>
                  <p className="pl-4">
                    level:{" "}
                    <span className="text-yellow-300">
                      "{randomRecommendedText?.difficulty || "Normal"}"
                    </span>
                  </p>
                  <p>{"}"}</p>
                </div>

                <div className="mt-5 flex justify-end">
                  <div className="rounded-2xl bg-orange-400 px-4 py-2 text-xl font-black text-white shadow-lg">
                    &lt;/&gt;
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section ref={languageRef} className="mt-10 scroll-mt-28">
            <p className="mb-4 text-sm font-black text-blue-700">
              01 언어 선택
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {LANGUAGE_OPTIONS.map((lang) => {
                const selected = selectedLanguage === lang.key;

                return (
                  <button
                    key={lang.key}
                    type="button"
                    onClick={() => setSelectedLanguage(lang.key)}
                    className={`rounded-3xl border bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl ${
                      selected
                        ? "border-blue-600 ring-2 ring-blue-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl font-black text-blue-700">
                      {lang.icon}
                    </div>

                    <h3 className="text-lg font-black">{lang.title}</h3>
                    <p className="mt-1 text-xs font-bold text-slate-500">
                      {lang.level}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section ref={contentRef} className="mt-10 scroll-mt-28">
            <p className="mb-4 text-sm font-black text-blue-700">
              02 콘텐츠 유형
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {CONTENT_TYPES.map((type) => {
                const selected = selectedContentType === type.key;

                return (
                  <button
                    key={type.key}
                    type="button"
                    onClick={() => setSelectedContentType(type.key)}
                    className={`rounded-3xl border bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl ${
                      selected
                        ? "border-violet-600 ring-2 ring-violet-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="text-3xl">{type.icon}</div>
                    <h3 className="mt-4 text-lg font-black">{type.label}</h3>
                  </button>
                );
              })}
            </div>
          </section>

          <section ref={difficultyRef} className="mt-10 scroll-mt-28">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-black text-blue-700">
                03 난이도 선택
              </p>
              <p className="text-xs font-bold text-slate-400">
                연결된 문제 수: {filteredTexts.length}개
              </p>
            </div>

            <div className="grid grid-cols-3 rounded-2xl bg-slate-100 p-2">
              {DIFFICULTY_OPTIONS.map((difficulty) => {
                const selected = selectedDifficulty === difficulty;

                return (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() => setSelectedDifficulty(difficulty)}
                    className={`rounded-xl py-4 text-sm font-black transition-all ${
                      selected
                        ? "bg-gradient-to-r from-blue-700 to-violet-600 text-white shadow-lg"
                        : "text-slate-500 hover:bg-white"
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                  현재 선택한 연습
                </p>
                <h3 className="mt-2 text-2xl font-black text-slate-900">
                  {selectedLanguageLabel} · {selectedContentTypeLabel} ·{" "}
                  {selectedDifficulty}
                </h3>
                <p className="mt-1 text-sm font-bold text-slate-500">
                  연결된 문제 수: {filteredTexts.length}개
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartPractice}
                className="rounded-2xl bg-gradient-to-r from-blue-700 to-violet-600 px-10 py-5 text-lg font-black text-white shadow-xl transition hover:scale-[1.02] active:scale-95"
              >
                연습 시작하기 →
              </button>
            </div>
          </section>

          <section ref={practiceListRef} className="mt-10 scroll-mt-28">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-black text-blue-700">04 추천 문제</p>
              <button className="rounded-full bg-slate-100 px-5 py-2 text-xs font-black text-slate-600">
                모든 문제 보기 →
              </button>
            </div>

            {loading ? (
              <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">
                문제를 불러오는 중입니다...
              </div>
            ) : filteredTexts.length === 0 ? (
              <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">
                현재 선택한 조건에 맞는 문제가 없습니다.
              </div>
            ) : (
              <div className="space-y-4">
                {(showAllProblems ? filteredTexts : filteredTexts.slice(0, 3)).map((text, index) => (
                  <button
                    key={text.id}
                    type="button"
                    onClick={() => navigate(`/practice/${text.id}`)}
                    className="flex w-full items-center justify-between rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div>
                      <h3 className="text-lg font-black">{text.title}</h3>
                      <div className="mt-3 flex gap-2">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-600">
                          #{selectedContentTypeLabel}
                        </span>
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-black text-violet-600">
                          #{selectedDifficulty}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 text-right">
                      <div>
                        <p className="text-xs text-slate-400">예상 WPM</p>
                        <p className="font-black">{220 - index * 5}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">플레이 횟수</p>
                        <p className="font-black">{35 - index * 11}회</p>
                      </div>
                      <span className="text-xl font-black text-slate-400">
                        ›
                      </span>
                    </div>
                  </button>
                ))}

                {filteredTexts.length > 3 && (
          <button
            type="button"
            onClick={() => setShowAllProblems((prev) => !prev)}
            className="w-full rounded-2xl bg-white py-4 text-sm font-black text-slate-600 shadow-sm hover:bg-slate-100"
          >
            {showAllProblems ? "접기 ↑" : "모든 문제 보기 →"}
          </button>
        )}
              </div>
            )}
          </section>
         
          <section ref={aiRef} className="mt-10 scroll-mt-28">
            <AIPracticeGeneratorCard
              selectedLanguage={selectedLanguageLabel}
              selectedDifficulty={selectedDifficulty}
              recommendation={aiRecommendation}
              onGenerate={handleGenerateAIPractice}
              onStartPractice={handleStartGeneratedPractice}
            />
          </section>
        </section>
      </main>
    </div>
  );
};

export default PracticeListPage;
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/common/Header";
import { getTexts } from "../api/practiceApi";
import { getMyRecords } from "../api/recordApi";
import PracticeTextCard from "../components/practice/PracticeTextCard";
import AIPracticeGeneratorCard from "../components/practice/AIPracticeGeneratorCard";
import { createCustomPractice } from "../api/aiApi";
import { buildAIPracticeRecommendation } from "../utils/aiPracticeRecommendation";

const LANGUAGE_OPTIONS = [
  {
    key: "python",
    title: "Python",
    desc: "가독성 높은 백엔드 스크립트",
    badge: "POPULAR",
    icon: "Py",
  },
  {
    key: "java",
    title: "Java",
    desc: "견고한 엔터프라이즈 환경",
    badge: "",
    icon: "Java",
  },
  {
    key: "c",
    title: "C",
    desc: "기초 문법과 시스템 프로그래밍",
    badge: "",
    icon: "C",
  },
];

const CONTENT_TYPES = [
  { key: "short", label: "짧은 글", sub: "언어별 기준" },
  { key: "long", label: "긴 글 (코드 블록)", sub: "언어별 기준" },
  { key: "symbol", label: "특수 기호", sub: "집중 훈련" },
];

const difficultyMap = {
  1: "Easy",
  2: "Normal",
  3: "Hard",
};

const getCodeLineCount = (content) => {
  if (!content) return 0;
  return content.split(/\r?\n/).length;
};

const getPracticeLengthType = (text) => {
  const lineCount = getCodeLineCount(text.content);
  const language = String(text.language || "").toLowerCase();

  if (language === "python") {
    return lineCount <= 10 ? "short" : "long";
  }

  if (language === "c") {
    return lineCount <= 14 ? "short" : "long";
  }

  if (language === "java") {
    return lineCount <= 16 ? "short" : "long";
  }

  return lineCount <= 10 ? "short" : "long";
};

const getPracticeNumber = (title) => {
  if (!title) return 999;

  const match = String(title).match(/(\d+)$/);

  return match ? Number(match[1]) : 999;
};

const sortPracticeTexts = (list) => {
  return [...list].sort((a, b) => {
    const numberA = getPracticeNumber(a.title);
    const numberB = getPracticeNumber(b.title);

    if (numberA !== numberB) {
      return numberA - numberB;
    }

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

  const [selectedLanguage, setSelectedLanguage] = useState("python");
  const [selectedContentType, setSelectedContentType] = useState("long");
  const [difficultyLevel, setDifficultyLevel] = useState(2);
  const [texts, setTexts] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const selectedDifficulty = difficultyMap[difficultyLevel];

  const aiRecommendation = useMemo(() => {
    return buildAIPracticeRecommendation(myRecords);
  }, [myRecords]);

  const selectedLanguageLabel = useMemo(() => {
    const found = LANGUAGE_OPTIONS.find((item) => item.key === selectedLanguage);
    return found ? found.title : selectedLanguage;
  }, [selectedLanguage]);

  const selectedContentTypeLabel = useMemo(() => {
    const found = CONTENT_TYPES.find((item) => item.key === selectedContentType);
    return found ? found.label : selectedContentType;
  }, [selectedContentType]);

  const handleGenerateAIPractice = async ({ language, difficulty, topic }) => {
    const result = await createCustomPractice({
      language,
      difficulty,
      topic,
    });

    return result;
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

      const textList = Array.isArray(data) ? data : [];
      setTexts(textList);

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
      } catch (recordError) {
        console.error("내 연습 기록 조회 실패:", recordError);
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

  const handleStartPractice = () => {
    if (filteredTexts.length === 0) {
      alert("현재 선택한 조건에 맞는 연습 문제가 없습니다.");
      return;
    }

    navigate(`/practice/${filteredTexts[0].id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />

      <main className="mx-auto max-w-[1440px] px-6 pb-20 pt-32 md:px-10">
        {/* Hero Header */}
        <header className="mb-16">
          <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-slate-900">
            연습 모드{" "}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              선택
            </span>
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-slate-600">
            당신만의 속도로 코딩 근육을 키워보세요. 언어부터 난이도까지,
            정교하게 설계된 트레이닝 옵션을 제공합니다.
          </p>
        </header>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Language Selection */}
          <section className="lg:col-span-8">
            <div className="h-full rounded-3xl bg-slate-100 p-8">
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                    Step 01
                  </span>
                  <h2 className="text-2xl font-bold">언어 선택</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const selected = selectedLanguage === lang.key;

                  return (
                    <button
                      key={lang.key}
                      type="button"
                      onClick={() => setSelectedLanguage(lang.key)}
                      className={`group rounded-3xl bg-white p-6 text-left transition-all duration-300 hover:shadow-lg ${
                        selected
                          ? "ring-2 ring-blue-600"
                          : "border border-slate-200"
                      }`}
                    >
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-lg font-bold text-blue-700 transition-transform group-hover:scale-110">
                        {lang.icon}
                      </div>

                      <h3 className="mb-1 text-lg font-bold text-slate-900">
                        {lang.title}
                      </h3>
                      <p className="mb-4 text-xs text-slate-500">{lang.desc}</p>

                      {selected ? (
                        <div className="flex items-center text-blue-700">
                          <span className="text-xs font-bold">선택됨</span>
                          <span className="ml-1 text-sm">✔</span>
                        </div>
                      ) : lang.badge ? (
                        <span className="rounded-full bg-indigo-100 px-2 py-1 text-[10px] font-bold text-indigo-700">
                          {lang.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {selectedContentType === "symbol" && (
                <p className="mt-4 text-sm text-slate-500">
                  특수 기호 모드는 현재 선택한 언어 안에서 제목에 특수기호가
                  포함된 기호 전용 예제만 제공합니다.
                </p>
              )}
            </div>
          </section>

          {/* Content Mode + Mini Game */}
          <aside className="flex flex-col gap-8 lg:col-span-4">
            <div className="flex-1 rounded-3xl bg-slate-200 p-8">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Step 02
              </span>
              <h2 className="mb-6 text-2xl font-bold">콘텐츠 유형</h2>

              <div className="space-y-3">
                {CONTENT_TYPES.map((type) => {
                  const selected = selectedContentType === type.key;

                  return (
                    <button
                      key={type.key}
                      type="button"
                      onClick={() => setSelectedContentType(type.key)}
                      className={`flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left transition-colors ${
                        selected
                          ? "ring-2 ring-blue-600"
                          : "border-2 border-transparent hover:border-blue-100 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span
                          className={`text-sm ${
                            selected ? "text-blue-700" : "text-slate-500"
                          }`}
                        >
                          ●
                        </span>
                        <span className="font-semibold text-slate-900">
                          {type.label}
                        </span>
                      </div>

                      <span
                        className={`text-xs ${
                          selected
                            ? "font-bold text-blue-700"
                            : "text-slate-500"
                        }`}
                      >
                        {type.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-indigo-600 p-8 text-white">
              <div className="relative z-10">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                  Mini Game
                </span>
                <h2 className="mb-6 text-2xl font-bold">미니게임</h2>

                <div className="flex gap-3">
                  <Link
                    to="/battle"
                    state={{ initialMode: "NORMAL" }}
                    className="flex flex-1 flex-col items-center rounded-2xl bg-white/20 px-2 py-3 text-center transition-colors hover:bg-white/30"
                  >
                    <span className="mb-1 text-xl">🎮</span>
                    <span className="text-sm font-bold">일반 모드</span>
                  </Link>

                  <Link
                    to="/battle"
                    state={{ initialMode: "RANKING" }}
                    className="flex flex-1 flex-col items-center rounded-2xl bg-white/20 px-2 py-3 text-center transition-colors hover:bg-white/30"
                  >
                    <span className="mb-1 text-xl">🏆</span>
                    <span className="text-sm font-bold">랭킹 모드</span>
                  </Link>
                </div>
              </div>

              <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
            </div>
          </aside>
        </div>

        {/* Difficulty & Settings Bottom Bar */}
        <section className="mt-12 rounded-3xl bg-slate-100 p-10">
          <div className="flex flex-col items-center justify-between gap-10 md:flex-row">
            <div className="w-full flex-1">
              <h3 className="mb-6 flex items-center text-lg font-bold">
                <span className="mr-2">⚙</span> 난이도 조절
              </h3>

              <div className="relative pt-1">
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="1"
                  value={difficultyLevel}
                  onChange={(e) => setDifficultyLevel(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg accent-blue-700"
                />

                <div className="mt-4 flex justify-between px-1">
                  <span
                    className={`text-xs font-bold ${
                      difficultyLevel === 1
                        ? "text-blue-700"
                        : "text-slate-500"
                    }`}
                  >
                    Easy
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      difficultyLevel === 2
                        ? "text-blue-700"
                        : "text-slate-500"
                    }`}
                  >
                    Normal
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      difficultyLevel === 3
                        ? "text-blue-700"
                        : "text-slate-500"
                    }`}
                  >
                    Hard
                  </span>
                </div>
              </div>
            </div>

            <div className="flex min-w-[420px] flex-none items-center gap-6">
              <div className="hidden min-w-[320px] text-right sm:block">
                <p className="text-sm font-medium text-slate-500">
                  현재 설정된 연습
                </p>

                <p className="w-[280px] whitespace-nowrap text-lg font-bold text-slate-900">
                  {selectedLanguageLabel} · {selectedContentTypeLabel} ·{" "}
                  {selectedDifficulty}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {loading
                    ? "문제를 불러오는 중..."
                    : `연결된 문제 수: ${filteredTexts.length}개`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartPractice}
                className="flex items-center rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 px-12 py-5 text-xl font-bold text-white shadow-xl transition-all hover:scale-[1.02] active:scale-95"
              >
                연습 시작하기
                <span className="ml-2">▶</span>
              </button>
            </div>
          </div>

          <div className="mt-8">
            <AIPracticeGeneratorCard
              selectedLanguage={selectedLanguageLabel}
              selectedDifficulty={selectedDifficulty}
              recommendation={aiRecommendation}
              onGenerate={handleGenerateAIPractice}
              onStartPractice={handleStartGeneratedPractice}
            />
          </div>
        </section>

        {/* 추천 문제 목록 */}
        <section className="mt-12">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Step 03
              </span>
              <h2 className="text-2xl font-bold">추천 문제</h2>
            </div>

            <p className="text-sm text-slate-500">
              현재 선택 조건에 맞는 문제 {filteredTexts.length}개
            </p>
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
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredTexts.map((text) => (
                <PracticeTextCard key={text.id} text={text} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="w-full border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between space-y-4 px-10 py-12 md:flex-row md:space-y-0">
          <div className="font-bold text-slate-400">CodeDash.</div>

          <div className="space-x-6 text-sm text-slate-500">
            <button className="transition-all hover:text-blue-600 hover:underline">
              이용약관
            </button>
            <button className="transition-all hover:text-blue-600 hover:underline">
              개인정보처리방침
            </button>
            <button className="transition-all hover:text-blue-600 hover:underline">
              고객센터
            </button>
          </div>

          <div className="text-sm text-slate-500 opacity-80">
            © 2024 CodeDash. 모든 권리 보유.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PracticeListPage;
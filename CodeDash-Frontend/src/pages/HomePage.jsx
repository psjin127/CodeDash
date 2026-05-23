import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/common/Header";

const API_BASE_URL = "http://127.0.0.1:8000";

const featureCards = [
  {
    icon: "</>",
    title: "다양한 언어 연습",
    desc: "Python, JavaScript, Java 등 주요 언어 타자 연습 지원",
    color: "from-blue-600 to-blue-500",
    path: "/practice",
  },
  {
    icon: "✦",
    title: "AI 코드 생성",
    desc: "AI가 실시간으로 맞춤 코드를 생성해 연습을 더 효과적으로",
    color: "from-violet-600 to-indigo-500",
    path: "/practice#ai-generator",
  },
  {
    icon: "🎮",
    title: "미니게임으로 재미있게",
    desc: "타자 배틀, 타이핑 챌린지 등 게임처럼 즐기는 연습",
    color: "from-blue-500 to-cyan-500",
    path: "/battle",
  },
  {
    icon: "★",
    title: "포인트 & 보상",
    desc: "연습하고 모은 포인트로 다양한 보상을 교환하세요",
    color: "from-amber-400 to-orange-500",
    path: "/shop",
  },
];

const LANGUAGE_BASE = [
  {
    key: "python",
    name: "Python",
    icon: "Py",
    color: "bg-blue-500",
  },
  {
    key: "java",
    name: "Java",
    icon: "☕",
    color: "bg-red-100",
  },
  {
    key: "c",
    name: "C",
    icon: "C",
    color: "bg-blue-700",
  },
];

const getToken = () => {
  const token =
    localStorage.getItem("codedash_access_token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("authToken") ||
    sessionStorage.getItem("codedash_access_token") ||
    sessionStorage.getItem("access_token") ||
    sessionStorage.getItem("accessToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("jwt") ||
    sessionStorage.getItem("authToken");

  if (!token) return null;

  return token.replace("Bearer ", "");
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "auto",
  });
};

const normalizeLanguage = (value) => {
  if (!value) return "unknown";

  const lang = String(value).trim().toLowerCase();

  if (lang === "python" || lang === "py" || lang === "파이썬") return "python";
  if (lang === "java" || lang === "자바") return "java";
  if (lang === "c" || lang === "c언어") return "c";
  if (lang === "javascript" || lang === "js") return "javascript";
  if (lang === "c++" || lang === "cpp") return "cpp";

  return lang;
};

const extractArray = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.texts)) return data.texts;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.record_list)) return data.record_list;
  if (Array.isArray(data?.practice_records)) return data.practice_records;

  return [];
};

const getPracticeTextId = (record) => {
  return (
    record.practice_text_id ??
    record.practiceTextId ??
    record.text_id ??
    record.textId ??
    record.practice_id ??
    record.practiceId ??
    record.practice_text?.id ??
    record.practiceText?.id ??
    record.text?.id ??
    null
  );
};

const getRecordLanguage = (record) => {
  return normalizeLanguage(
    record.language ||
      record.lang ||
      record.text_language ||
      record.practice_text_language ||
      record.practiceTextLanguage ||
      record.practice_text?.language ||
      record.practiceText?.language ||
      record.text?.language ||
      record.practice?.language ||
      record.practice_text?.lang ||
      record.practiceText?.lang ||
      record.text?.lang
  );
};

const getRecordAccuracy = (record) => {
  return Number(
    record.accuracy ??
      record.accuracy_rate ??
      record.accuracyRate ??
      record.correct_rate ??
      record.correctRate ??
      record.accuracy_percent ??
      record.accuracyPercent ??
      record.score ??
      record.result_accuracy ??
      0
  );
};

const getRecordWpm = (record) => {
  return Number(
    record.wpm ??
      record.typing_speed ??
      record.typingSpeed ??
      record.speed ??
      record.result_wpm ??
      record.cpm ??
      0
  );
};

const getRecordCombo = (record) => {
  return Number(
    record.max_combo ??
      record.maxCombo ??
      record.combo ??
      record.best_combo ??
      record.bestCombo ??
      record.streak ??
      0
  );
};

const getRecordDurationSeconds = (record) => {
  const value = Number(
    record.duration_seconds ??
      record.durationSeconds ??
      record.duration ??
      record.practice_time ??
      record.practiceTime ??
      record.time_taken ??
      record.timeTaken ??
      record.elapsed_time ??
      record.elapsedTime ??
      0
  );

  if (value > 0 && value < 1000) return value;
  if (value >= 1000) return Math.round(value / 1000);

  return 0;
};

const getRecordDate = (record) => {
  const value =
    record.created_at ||
    record.createdAt ||
    record.finished_at ||
    record.finishedAt ||
    record.completed_at ||
    record.completedAt ||
    record.updated_at ||
    record.updatedAt ||
    record.date;

  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const getThisWeekStart = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;

  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  monday.setHours(0, 0, 0, 0);

  return monday;
};

const formatDuration = (totalSeconds) => {
  const seconds = Math.max(0, Number(totalSeconds || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
};

const getLevelFromCount = (count) => {
  return Math.max(1, Math.floor(count / 5) + 1);
};

const getTypeFromLevel = (level) => {
  if (level >= 15) return "고급";
  if (level >= 8) return "중급";
  return "초급";
};

function WeeklyGraph({ data }) {
  const hasData = data.some((item) => item.count > 0 || item.avgWpm > 0);

  const chartWidth = 700;
  const chartHeight = 160;
  const paddingX = 36;
  const paddingY = 28;

  const maxWpm = Math.max(...data.map((item) => item.avgWpm), 1);

  const points = data.map((item, index) => {
    const x =
      paddingX +
      (index * (chartWidth - paddingX * 2)) / Math.max(data.length - 1, 1);

    const y =
      chartHeight -
      paddingY -
      (item.avgWpm / maxWpm) * (chartHeight - paddingY * 2);

    return {
      ...item,
      x,
      y,
    };
  });

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");

  const areaPoints = [
    `${points[0]?.x || paddingX},${chartHeight - paddingY}`,
    linePoints,
    `${points[points.length - 1]?.x || chartWidth - paddingX},${
      chartHeight - paddingY
    }`,
  ].join(" ");

  if (!hasData) {
    return (
      <div className="mt-8 flex h-44 items-center justify-center rounded-3xl bg-white/80 p-4 text-center">
        <div>
          <p className="text-sm font-black text-slate-500">
            이번 주 그래프 데이터가 아직 없습니다.
          </p>
          <p className="mt-2 text-xs font-bold text-slate-400">
            연습을 완료하면 요일별 WPM 그래프가 표시됩니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-3xl bg-white/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-black text-slate-700">요일별 평균 WPM</p>
          <p className="text-xs font-bold text-slate-400">
            이번 주 연습 기록 기준
          </p>
        </div>

        <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-600">
          최고 {maxWpm} WPM
        </div>
      </div>

      <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-white">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="weeklyArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3].map((line) => {
            const y =
              paddingY +
              (line * (chartHeight - paddingY * 2)) / 3;

            return (
              <line
                key={line}
                x1={paddingX}
                x2={chartWidth - paddingX}
                y1={y}
                y2={y}
                stroke="#dbeafe"
                strokeWidth="1"
              />
            );
          })}

          <polygon points={areaPoints} fill="url(#weeklyArea)" />

          <polyline
            points={linePoints}
            fill="none"
            stroke="#2563eb"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((point) => (
            <g key={point.day}>
              <circle
                cx={point.x}
                cy={point.y}
                r="7"
                fill="#2563eb"
                stroke="white"
                strokeWidth="4"
              />
              <text
                x={point.x}
                y={point.y - 14}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#1e40af"
              >
                {point.avgWpm > 0 ? point.avgWpm : ""}
              </text>
            </g>
          ))}
        </svg>

        <div className="absolute bottom-2 left-0 grid w-full grid-cols-7 px-7 text-center text-xs font-black text-slate-400">
          {data.map((item) => (
            <span key={item.day}>{item.day}</span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-slate-500">
        {data.map((item) => (
          <div key={item.day} className="rounded-xl bg-white px-1 py-2">
            <p className="text-blue-600">{item.count}회</p>
            <p>{item.avgAccuracy}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setRecordsLoading(true);
        setRecordsError("");

        const token = getToken();

        if (!token) {
          setRecords([]);
          setRecordsError("로그인 후 기록을 확인할 수 있습니다.");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const recordsResponse = await fetch(`${API_BASE_URL}/records/me`, {
          method: "GET",
          headers,
        });

        if (!recordsResponse.ok) {
          throw new Error(`기록 조회 실패: ${recordsResponse.status}`);
        }

        const recordsData = await recordsResponse.json();
        const rawRecords = extractArray(recordsData);

        let texts = [];

        try {
          const textsResponse = await fetch(`${API_BASE_URL}/texts`, {
            method: "GET",
            headers,
          });

          if (textsResponse.ok) {
            const textsData = await textsResponse.json();
            texts = extractArray(textsData);
          }
        } catch (error) {
          console.warn("연습문제 목록을 불러오지 못했습니다.", error);
        }

        const textMap = new Map();

        texts.forEach((text) => {
          const id = text.id ?? text.text_id ?? text.textId;

          if (id !== undefined && id !== null) {
            textMap.set(String(id), text);
          }
        });

        const mergedRecords = rawRecords.map((record) => {
          const practiceTextId = getPracticeTextId(record);

          const matchedText =
            practiceTextId !== null && practiceTextId !== undefined
              ? textMap.get(String(practiceTextId))
              : null;

          return {
            ...record,
            practice_text:
              record.practice_text || record.practiceText || matchedText,
            text: record.text || matchedText,
            language:
              record.language ||
              record.practice_text?.language ||
              record.practiceText?.language ||
              record.text?.language ||
              matchedText?.language,
          };
        });

        setRecords(mergedRecords);
      } catch (error) {
        console.error("내 기록 불러오기 실패:", error);
        setRecords([]);
        setRecordsError("기록을 불러오지 못했습니다.");
      } finally {
        setRecordsLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const languageProgress = useMemo(() => {
    return LANGUAGE_BASE.map((language) => {
      const languageRecords = records.filter(
        (record) => getRecordLanguage(record) === language.key
      );

      const count = languageRecords.length;
      const level = getLevelFromCount(count);
      const type = getTypeFromLevel(level);

      const percent =
        count === 0 ? 0 : Math.min(100, Math.round(((count % 5) / 5) * 100));

      const avgAccuracy =
        count > 0
          ? languageRecords.reduce(
              (sum, record) => sum + getRecordAccuracy(record),
              0
            ) / count
          : 0;

      const avgWpm =
        count > 0
          ? languageRecords.reduce(
              (sum, record) => sum + getRecordWpm(record),
              0
            ) / count
          : 0;

      return {
        ...language,
        count,
        level,
        type,
        percent,
        avgAccuracy: Math.round(avgAccuracy * 10) / 10,
        avgWpm: Math.round(avgWpm),
      };
    });
  }, [records]);

  const weeklyStats = useMemo(() => {
    const weekStart = getThisWeekStart();

    const weekRecords = records.filter((record) => {
      const date = getRecordDate(record);
      return date && date >= weekStart;
    });

    const sourceRecords = weekRecords.length > 0 ? weekRecords : records;

    const totalDuration = sourceRecords.reduce(
      (sum, record) => sum + getRecordDurationSeconds(record),
      0
    );

    const avgWpm =
      sourceRecords.length > 0
        ? sourceRecords.reduce((sum, record) => sum + getRecordWpm(record), 0) /
          sourceRecords.length
        : 0;

    const avgAccuracy =
      sourceRecords.length > 0
        ? sourceRecords.reduce(
            (sum, record) => sum + getRecordAccuracy(record),
            0
          ) / sourceRecords.length
        : 0;

    const maxCombo =
      sourceRecords.length > 0
        ? Math.max(...sourceRecords.map((record) => getRecordCombo(record)))
        : 0;

    return {
      totalDuration,
      avgWpm: Math.round(avgWpm),
      avgAccuracy: Math.round(avgAccuracy * 10) / 10,
      maxCombo,
      solvedCount: sourceRecords.length,
    };
  }, [records]);

  const weeklyGraphData = useMemo(() => {
    const weekStart = getThisWeekStart();

    return ["월", "화", "수", "목", "금", "토", "일"].map((day, index) => {
      const current = new Date(weekStart);
      current.setDate(weekStart.getDate() + index);

      const dayStart = new Date(current);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(current);
      dayEnd.setHours(23, 59, 59, 999);

      const dayRecords = records.filter((record) => {
        const date = getRecordDate(record);
        return date && date >= dayStart && date <= dayEnd;
      });

      const avgWpm =
        dayRecords.length > 0
          ? dayRecords.reduce((sum, record) => sum + getRecordWpm(record), 0) /
            dayRecords.length
          : 0;

      const avgAccuracy =
        dayRecords.length > 0
          ? dayRecords.reduce(
              (sum, record) => sum + getRecordAccuracy(record),
              0
            ) / dayRecords.length
          : 0;

      return {
        day,
        count: dayRecords.length,
        avgWpm: Math.round(avgWpm),
        avgAccuracy: Math.round(avgAccuracy * 10) / 10,
      };
    });
  }, [records]);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      <main className="mx-auto w-full max-w-[1680px] px-8 pb-16 pt-12 md:px-16 xl:px-20">
        <section className="grid min-h-[560px] grid-cols-1 items-center gap-16 lg:grid-cols-[0.95fr_1.05fr] xl:gap-24">
          <div className="w-full max-w-[760px]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-blue-50 px-5 py-2.5 text-sm font-bold text-blue-700">
              <span>🚀</span>
              <span>즐겁게 치는 만큼 실력이 오른다!</span>
            </div>

            <h1 className="text-5xl font-black leading-[1.08] tracking-tight text-slate-950 md:text-6xl xl:text-7xl">
              코딩 타자 연습으로
              <br />
              <span className="relative inline-block text-blue-600">
                재미있게 실력 업!
                <span className="absolute -bottom-2 left-0 h-2 w-full rounded-full bg-blue-200" />
              </span>
              <span className="ml-3 text-blue-500">⚡</span>
            </h1>

            <p className="mt-8 max-w-2xl text-lg font-medium leading-8 text-slate-600">
              코드의 구조를 이해하고, 정확도와 속도를 향상시키는
              <br />
              체계적인 연습을 AI와 함께 경험하세요.
            </p>

            <div className="mt-9 flex flex-wrap gap-5">
              <Link
                to="/practice"
                onClick={scrollToTop}
                className="inline-flex items-center gap-3 rounded-2xl bg-blue-600 px-9 py-4 text-base font-black text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                지금 무료로 시작하기
                <span>⚡</span>
              </Link>

              <Link
                to="/practice"
                onClick={scrollToTop}
                className="inline-flex items-center gap-3 rounded-2xl border border-blue-100 bg-white px-9 py-4 text-base font-black text-blue-600 shadow-sm transition hover:-translate-y-1 hover:bg-blue-50"
              >
                기능 둘러보기
                <span className="text-xl">›</span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-7">
              <div>
                <p className="text-xl font-black text-blue-600">
                  {recordsLoading ? "..." : records.length}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  나의 전체 연습 기록
                </p>
              </div>

              <div className="hidden h-10 w-px bg-slate-200 md:block" />

              <div>
                <p className="text-xl font-black text-blue-600">
                  {weeklyStats.avgAccuracy || 0}%
                </p>
                <p className="text-xs font-bold text-slate-500">평균 정확도</p>
              </div>

              <div className="hidden h-10 w-px bg-slate-200 md:block" />

              <div>
                <p className="text-xl font-black text-blue-600">
                  {weeklyStats.avgWpm || 0}
                </p>
                <p className="text-xs font-bold text-slate-500">평균 WPM</p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[500px] w-full">
            <div className="absolute inset-0 rounded-[3rem] bg-gradient-to-br from-blue-50 via-white to-indigo-50" />
            <div className="absolute right-4 top-2 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl" />
            <div className="absolute bottom-10 left-10 h-56 w-56 rounded-full bg-indigo-100/60 blur-3xl" />

            <div className="absolute left-0 top-20 z-30 rounded-3xl bg-white p-5 shadow-2xl shadow-blue-100">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                WPM
              </p>
              <p className="mt-1 text-4xl font-black text-blue-600">
                {weeklyStats.avgWpm || 0}
              </p>
              <p className="text-xs font-bold text-indigo-400">평균 속도</p>
            </div>

            <div className="absolute left-2 top-56 z-30 rounded-3xl bg-white p-5 shadow-2xl shadow-blue-100">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                정확도
              </p>
              <p className="mt-1 text-4xl font-black text-emerald-500">
                {weeklyStats.avgAccuracy || 0}%
              </p>
              <p className="text-xs font-bold text-emerald-400">평균 정확도</p>
            </div>

            <div className="absolute right-0 top-8 z-20 w-[700px] max-w-full rounded-[2rem] border border-blue-300 bg-slate-950 p-5 shadow-[0_30px_80px_rgba(37,99,235,0.28)]">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400" />
                  <span className="h-3 w-3 rounded-full bg-green-400" />
                </div>

                <p className="text-sm font-bold text-slate-300">
                  나의 연습 기록
                </p>

                <p className="text-sm font-bold text-slate-400">
                  {weeklyStats.solvedCount}회
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950 p-4 font-mono text-sm leading-8 text-slate-200">
                <p>
                  <span className="mr-4 text-slate-500">1</span>
                  <span className="text-pink-400">const</span>{" "}
                  myPracticeStats = {"{"}
                </p>
                <p>
                  <span className="mr-4 text-slate-500">2</span>
                  {"  "}records:{" "}
                  <span className="text-yellow-300">
                    {weeklyStats.solvedCount}
                  </span>
                  ,
                </p>
                <p>
                  <span className="mr-4 text-slate-500">3</span>
                  {"  "}avgWpm:{" "}
                  <span className="text-blue-300">{weeklyStats.avgWpm}</span>,
                </p>
                <p>
                  <span className="mr-4 text-slate-500">4</span>
                  {"  "}accuracy:{" "}
                  <span className="text-emerald-300">
                    "{weeklyStats.avgAccuracy}%"
                  </span>
                  ,
                </p>
                <p>
                  <span className="mr-4 text-slate-500">5</span>
                  {"  "}maxCombo:{" "}
                  <span className="text-purple-300">
                    {weeklyStats.maxCombo}
                  </span>
                  ,
                </p>
                <p>
                  <span className="mr-4 text-slate-500">6</span>
                  {"}"}
                </p>
                <p className="rounded-lg bg-blue-500/20 px-2">
                  <span className="mr-4 text-slate-500">7</span>
                  <span className="text-pink-400">return</span>{" "}
                  keepPracticing();
                </p>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm font-bold text-white">
                <span>정확도 {weeklyStats.avgAccuracy || 0}%</span>

                <div className="h-3 flex-1 rounded-full bg-slate-700">
                  <div
                    className="h-3 rounded-full bg-emerald-400"
                    style={{
                      width: `${Math.min(100, weeklyStats.avgAccuracy || 0)}%`,
                    }}
                  />
                </div>

                <span>WPM {weeklyStats.avgWpm || 0}</span>
              </div>
            </div>

            <div className="absolute right-0 top-36 z-30 w-56 rounded-3xl bg-white p-5 shadow-2xl shadow-blue-100">
              <p className="mb-2 text-sm font-black text-blue-600">
                🤖 AI 피드백
              </p>
              <p className="text-sm font-bold leading-6 text-slate-700">
                {weeklyStats.avgAccuracy >= 90
                  ? "좋아요! 정확도가 안정적으로 유지되고 있어요."
                  : "정확도 향상을 위해 천천히 입력해보세요."}
              </p>

              <div className="mt-4 h-2 rounded-full bg-blue-100">
                <div
                  className="h-2 rounded-full bg-blue-600"
                  style={{
                    width: `${Math.min(100, weeklyStats.avgAccuracy || 20)}%`,
                  }}
                />
              </div>
            </div>

            <div className="absolute bottom-16 right-8 z-30 rounded-3xl bg-white p-5 shadow-2xl shadow-blue-100">
              <p className="text-sm font-black text-orange-500">🔥 연습 횟수</p>
              <p className="mt-1 text-4xl font-black text-slate-950">
                {weeklyStats.solvedCount}
              </p>
              <p className="text-sm font-bold text-slate-500">회</p>
              <p className="mt-1 text-xs font-bold text-slate-400">
                계속 기록 중!
              </p>
            </div>

            <div className="absolute bottom-12 left-[62%] z-30 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-black text-white shadow-2xl shadow-blue-300">
              &lt;/&gt;
            </div>
          </div>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featureCards.map((card) => (
            <Link
              key={card.title}
              to={card.path}
              onClick={card.path === "/practice" ? scrollToTop : undefined}
              className="group block rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-xl font-black text-white shadow-lg`}
              >
                {card.icon}
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-slate-950">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                    {card.desc}
                  </p>
                </div>

                <span className="text-xl font-black text-blue-500 transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          ))}
        </section>

        {recordsError && (
          <div className="mt-6 rounded-2xl bg-amber-50 px-5 py-4 text-sm font-bold text-amber-600">
            {recordsError}
          </div>
        )}

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-950">
                ⭐ 언어별 연습 현황
              </h2>

              <Link
                to="/practice"
                onClick={scrollToTop}
                className="text-sm font-bold text-blue-600"
              >
                전체 보기 ›
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {languageProgress.map((lang) => (
                <Link
                  key={lang.name}
                  to="/practice"
                  onClick={scrollToTop}
                  className="rounded-3xl border border-slate-100 bg-slate-50 p-5 transition hover:-translate-y-1 hover:bg-blue-50"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${lang.color} text-sm font-black text-white`}
                  >
                    {lang.icon}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-slate-950">{lang.name}</h3>
                      <p className="text-xs font-bold text-slate-400">
                        Lv. {lang.level} · {lang.type}
                      </p>
                    </div>

                    <p className="text-xs font-black text-blue-600">
                      {lang.count}회
                    </p>
                  </div>

                  <div className="mt-4 h-2 rounded-full bg-slate-200">
                    <div
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: `${lang.percent}%` }}
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-xs font-bold text-slate-500">
                    <span>정확도 {lang.avgAccuracy || 0}%</span>
                    <span>{lang.avgWpm || 0} WPM</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-7 shadow-sm">
            <h2 className="mb-6 text-xl font-black text-slate-950">나의 기록</h2>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <p className="text-sm font-bold text-slate-500">연습 시간</p>
                <p className="mt-2 text-2xl font-black text-slate-950">
                  {formatDuration(weeklyStats.totalDuration)}
                </p>
                <p className="text-xs font-bold text-emerald-500">누적/주간</p>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-500">평균 WPM</p>
                <p className="mt-2 text-2xl font-black text-slate-950">
                  {weeklyStats.avgWpm || 0}
                </p>
                <p className="text-xs font-bold text-emerald-500">평균값</p>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-500">정확도</p>
                <p className="mt-2 text-2xl font-black text-slate-950">
                  {weeklyStats.avgAccuracy || 0}%
                </p>
                <p className="text-xs font-bold text-emerald-500">평균값</p>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-500">문제 해결</p>
                <p className="mt-2 text-2xl font-black text-slate-950">
                  {weeklyStats.solvedCount}
                </p>
                <p className="text-xs font-bold text-emerald-500">기록 수</p>
              </div>
            </div>

            <WeeklyGraph data={weeklyGraphData} />
          </div>
        </section>
      </main>
    </div>
  );
}
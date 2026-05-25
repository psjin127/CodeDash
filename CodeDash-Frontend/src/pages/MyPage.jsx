import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMyProfile } from "../api/userApi";
import { getMyRecords, getMyRecordStats } from "../api/recordApi";
import { getTextDetail } from "../api/practiceApi";
import BattleSection from "../components/mypage/BattleSection";
import { useAuth } from "../contexts/AuthContext"; // 👈 추가
import {
  getTodayDailyQuests,
  claimDailyQuestReward,
  getAchievements,
  claimAchievementReward,
  getMyAttendance,
} from "../api/questApi";
import DailyQuestSection from "../components/mypage/DailyQuestSection";
import AchievementSection from "../components/mypage/AchievementSection";
import AttendanceSection from "../components/mypage/AttendanceSection";
import InventorySection from "../components/mypage/InventorySection";
import EquippedProfileIcon from "../components/common/EquippedProfileIcon";
import Wordmark from "../components/common/Wordmark";


const getNumber = (value) => Number(value || 0);

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDuration = (secondsValue) => {
  const seconds = Math.max(0, getNumber(secondsValue));
  const hour = Math.floor(seconds / 3600);
  const min = Math.floor((seconds % 3600) / 60);
  const sec = Math.floor(seconds % 60);

  if (hour > 0) return `${hour}시간 ${min}분`;
  if (min > 0) return `${min}분 ${sec}초`;
  return `${sec}초`;
};

const getRecordTitle = (record) => {
  return (
    record.practice_text?.title ||
    record.text?.title ||
    record.title ||
    `연습 기록 #${record.id}`
  );
};

const getRecordLanguage = (record) => {
  return (
    record.practice_text?.language ||
    record.text?.language ||
    record.language ||
    "CODE"
  );
};

const getLanguageBadge = (language) => {
  const value = String(language || "CODE").toUpperCase();

  if (value.includes("PYTHON")) return "PY";
  if (value.includes("JAVA") && !value.includes("SCRIPT")) return "JA";
  if (value.includes("JAVASCRIPT")) return "JS";
  if (value.includes("JS")) return "JS";
  if (value.includes("TYPESCRIPT")) return "TS";
  if (value.includes("C++")) return "C++";
  if (value === "C") return "C";

  return value.slice(0, 2);
};

const calculateXp = (record) => {
  const speed = getNumber(record.typing_speed);
  const accuracy = getNumber(record.accuracy);
  return Math.round(speed * 3 + accuracy * 2);
};

const buildStatsFromRecords = (records) => {
  if (!records || records.length === 0) {
    return {
      total_count: 0,
      avg_speed: 0,
      max_speed: 0,
      avg_accuracy: 0,
      max_accuracy: 0,
      total_duration: 0,
      total_chars: 0,
      correct_chars: 0,
      mistake_count: 0,
    };
  }

  const totalSpeed = records.reduce(
    (sum, record) => sum + getNumber(record.typing_speed),
    0
  );

  const totalAccuracy = records.reduce(
    (sum, record) => sum + getNumber(record.accuracy),
    0
  );

  return {
    total_count: records.length,
    avg_speed: totalSpeed / records.length,
    max_speed: Math.max(...records.map((record) => getNumber(record.typing_speed))),
    avg_accuracy: totalAccuracy / records.length,
    max_accuracy: Math.max(...records.map((record) => getNumber(record.accuracy))),
    total_duration: records.reduce(
      (sum, record) => sum + getNumber(record.duration),
      0
    ),
    total_chars: records.reduce(
      (sum, record) => sum + getNumber(record.total_chars),
      0
    ),
    correct_chars: records.reduce(
      (sum, record) => sum + getNumber(record.correct_chars),
      0
    ),
    mistake_count: records.reduce(
      (sum, record) => sum + getNumber(record.mistake_count),
      0
    ),
  };
};

const getStatValue = (stats, fallbackStats, keys) => {
  for (const key of keys) {
    if (stats?.[key] !== undefined && stats?.[key] !== null) {
      return stats[key];
    }
  }

  for (const key of keys) {
    if (fallbackStats?.[key] !== undefined && fallbackStats?.[key] !== null) {
      return fallbackStats[key];
    }
  }

  return 0;
};

const getTopPercent = (totalRecords, avgAccuracy) => {
  if (totalRecords >= 100 && avgAccuracy >= 95) return "3.2";
  if (totalRecords >= 50 && avgAccuracy >= 90) return "8.5";
  if (totalRecords >= 20) return "15.0";
  if (totalRecords >= 5) return "35.0";
  return "75.0";
};

export default function MyPage() {
  const { addPoints } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [recordsError, setRecordsError] = useState("");

  const [dailyQuests, setDailyQuests] = useState([]);
  const [dailyQuestLoading, setDailyQuestLoading] = useState(true);
  const [dailyQuestError, setDailyQuestError] = useState("");
  const [claimingQuestId, setClaimingQuestId] = useState(null);

  const [achievements, setAchievements] = useState([]);
  const [achievementLoading, setAchievementLoading] = useState(true);
  const [achievementError, setAchievementError] = useState("");
  const [claimingAchievementId, setClaimingAchievementId] = useState(null);

  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  useEffect(() => {
    const fetchRecordsWithText = async () => {
      const recordList = await getMyRecords();

      const recordsWithText = await Promise.all(
        recordList.map(async (record) => {
          if (!record.text_id) {
            return {
              ...record,
              practice_text: null,
            };
          }

          try {
            const practiceText = await getTextDetail(record.text_id);

            return {
              ...record,
              practice_text: practiceText,
            };
          } catch (error) {
            console.error("연습 문제 정보 조회 실패:", error);

            return {
              ...record,
              practice_text: null,
            };
          }
        })
      );

      return recordsWithText;
    };

    const fetchMyPageData = async () => {
      setLoading(true);
      setRecordsLoading(true);
      setRecordsError("");

      setDailyQuestLoading(true);
      setDailyQuestError("");

      setAchievementLoading(true);
      setAchievementError("");

      setAttendanceLoading(true);

      try {
        const [
          profileResult,
          recordsResult,
          statsResult,
          dailyQuestResult,
          achievementResult,
          attendanceResult,
        ] = await Promise.allSettled([
          getMyProfile(),
          fetchRecordsWithText(),
          getMyRecordStats(),
          getTodayDailyQuests(),
          getAchievements(),
          getMyAttendance(),
        ]);

        if (profileResult.status === "fulfilled") {
          setUser(profileResult.value);
        } else {
          console.error("내 정보 불러오기 실패:", profileResult.reason);
        }

        if (recordsResult.status === "fulfilled") {
          setRecords(recordsResult.value);
        } else {
          console.error("연습 기록 불러오기 실패:", recordsResult.reason);
          setRecords([]);
          setRecordsError("연습 기록을 불러오지 못했습니다.");
        }

        if (statsResult.status === "fulfilled") {
          setStats(statsResult.value);
        } else {
          console.error("연습 통계 불러오기 실패:", statsResult.reason);
          setStats(null);
        }

        if (dailyQuestResult.status === "fulfilled") {
          setDailyQuests(dailyQuestResult.value);
          setDailyQuestError("");
        } else {
          console.error("일일퀘스트 불러오기 실패:", dailyQuestResult.reason);
          setDailyQuests([]);
          setDailyQuestError("일일퀘스트를 불러오지 못했습니다.");
        }

        if (achievementResult.status === "fulfilled") {
          setAchievements(achievementResult.value);
          setAchievementError("");
        } else {
          console.error("업적 불러오기 실패:", achievementResult.reason);
          setAchievements([]);
          setAchievementError("업적을 불러오지 못했습니다.");
        }

        if (attendanceResult.status === "fulfilled") {
          setAttendanceSummary(attendanceResult.value);
        } else {
          console.error("출석 정보 불러오기 실패:", attendanceResult.reason);
          setAttendanceSummary(null);
        }
      } finally {
        setLoading(false);
        setRecordsLoading(false);
        setDailyQuestLoading(false);
        setAchievementLoading(false);
        setAttendanceLoading(false);
      }
    };

    fetchMyPageData();
  }, []);

  const handleClaimDailyQuest = async (userDailyQuestId) => {
    try {
      setClaimingQuestId(userDailyQuestId);

      const result = await claimDailyQuestReward(userDailyQuestId);

      setDailyQuests((prev) =>
        prev.map((quest) =>
          quest.id === userDailyQuestId
            ? { ...quest, reward_claimed: true, completed: true }
            : quest
        )
      );

      if (result?.current_points !== undefined) {
        setUser((prev) =>
          prev ? { ...prev, points: result.current_points } : prev
        );
      }

      if (result?.reward_points) {
        await addPoints(Number(result.reward_points)); // 👈 추가
      }
      

      alert(`보상을 수령했습니다. +${result.reward_points}P`);
    } catch (error) {
      console.error("일일퀘스트 보상 수령 실패:", error);
      alert("보상 수령에 실패했습니다.");
    } finally {
      setClaimingQuestId(null);
    }
  };

  const handleClaimAchievement = async (userAchievementId) => {
    try {
      setClaimingAchievementId(userAchievementId);

      const result = await claimAchievementReward(userAchievementId);

      setAchievements((prev) =>
        prev.map((item) =>
          item.id === userAchievementId
            ? { ...item, reward_claimed: true, completed: true }
            : item
        )
      );

      if (result?.current_points !== undefined) {
        setUser((prev) =>
          prev ? { ...prev, points: result.current_points } : prev
        );
      }

      if (result?.reward_points) {
        await addPoints(Number(result.reward_points)); // 👈 추가
      }
      
      alert(`업적 보상을 수령했습니다. +${result.reward_points}P`);
    } catch (error) {
      console.error("업적 보상 수령 실패:", error);
      alert("업적 보상 수령에 실패했습니다.");
    } finally {
      setClaimingAchievementId(null);
    }
  };

  const fallbackStats = useMemo(() => {
    return buildStatsFromRecords(records);
  }, [records]);

  const totalCount = getNumber(
    getStatValue(stats, fallbackStats, [
      "total_count",
      "record_count",
      "total_records",
    ])
  );

  const avgSpeed = getNumber(
    getStatValue(stats, fallbackStats, [
      "avg_speed",
      "average_speed",
      "avg_wpm",
    ])
  );

  const maxSpeed = getNumber(
    getStatValue(stats, fallbackStats, [
      "max_speed",
      "best_speed",
      "best_wpm",
    ])
  );

  const avgAccuracy = getNumber(
    getStatValue(stats, fallbackStats, [
      "avg_accuracy",
      "average_accuracy",
    ])
  );

  const totalDuration = getNumber(
    getStatValue(stats, fallbackStats, [
      "total_duration",
      "duration",
      "total_time",
    ])
  );

  const totalChars = getNumber(
    getStatValue(stats, fallbackStats, [
      "total_chars",
      "total_typed_chars",
    ])
  );

  const topPercent = getTopPercent(totalCount, avgAccuracy);

  const languageDistribution = useMemo(() => {
    const map = new Map();

    records.forEach((record) => {
      const language = getRecordLanguage(record);
      map.set(language, (map.get(language) || 0) + 1);
    });

    const total = records.length || 1;

    return Array.from(map.entries())
      .map(([language, count]) => ({
        language,
        count,
        percent: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }, [records]);

  const nickname = user?.nickname || user?.username || "사용자";
  const schoolDescription = user?.school_name
    ? `${user.school_name} 소속으로 CodeDash에서 코딩 타자 연습을 진행하고 있습니다.`
    : "CodeDash에서 코딩 타자 연습을 진행하고 있습니다.";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f7fb]">
        <div className="rounded-3xl bg-white px-10 py-8 text-center shadow-sm">
          <p className="font-bold text-slate-700">마이페이지를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] font-sans">
      <aside className="fixed hidden h-screen w-[260px] flex-col border-r border-slate-200 bg-[#f8fafc] px-6 py-8 md:flex">
        <Link
          to="/"
          className="mb-14 flex items-center gap-3 transition hover:opacity-80"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            C
          </div>

          <h1 className="text-xl font-extrabold"><Wordmark /></h1>
        </Link>

        <div className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
          메인 메뉴
        </div>

        <nav className="space-y-3">
          <button
            type="button"
            onClick={() => setActiveTab("practice-hub")}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 transition ${
              activeTab === "practice-hub"
                ? "bg-white font-bold text-blue-600 shadow"
                : "text-slate-500 hover:bg-white hover:shadow"
            }`}
          >
            📄 연습 허브
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("game-mode")}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 transition ${
              activeTab === "game-mode"
                ? "bg-white font-bold text-blue-600 shadow"
                : "text-slate-500 hover:bg-white hover:shadow"
            }`}
          >
            🎮 게임 모드
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 transition ${
              activeTab === "inventory"
                ? "bg-white font-bold text-blue-600 shadow"
                : "text-slate-500 hover:bg-white hover:shadow"
            }`}
          >
            📦 인벤토리
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 transition ${
              activeTab === "profile"
                ? "bg-white font-bold text-blue-600 shadow"
                : "text-slate-500 hover:bg-white hover:shadow"
            }`}
          >
            👤 프로필
          </button>
        </nav>

        <div className="mt-auto">
          <div className="rounded-3xl bg-blue-100 p-5">
            <div className="mb-3 text-sm font-bold text-blue-700">
              {nickname}
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-blue-200">
              <div
                className="h-full bg-blue-600"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(10, getNumber(user?.points) % 100)
                  )}%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {user?.points ? `${user.points} 포인트 보유` : "0 포인트 보유"}
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:ml-[260px] md:p-10">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-extrabold">
            {activeTab === "game-mode"
              ? "게임 모드 기록"
              : activeTab === "inventory"
              ? "인벤토리"
              : activeTab === "practice-hub"
              ? "연습 허브"
              : "내 통계"}
          </h2>

          <EquippedProfileIcon
            name={nickname}
            size={44}
            className="rounded-full"
          />
        </div>

        {activeTab === "profile" && (
          <>
            {recordsError && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
                {recordsError}
              </div>
            )}

            <section className="mb-8 grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl bg-white p-8 shadow-sm lg:col-span-8">
                <div className="flex flex-col gap-8 md:flex-row">
                  <div className="relative">
                    <EquippedProfileIcon
                      name={nickname}
                      size={160}
                      className="rounded-[2rem]"
                    />

                    <div className="absolute -bottom-3 -right-3 rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
                      {user?.points ? `${user.points} P` : "0 P"}
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <h1 className="text-5xl font-black">{nickname}</h1>

                      <span className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                        {user?.tier || "기본 티어"}
                      </span>
                    </div>

                    <p className="max-w-xl leading-7 text-slate-600">
                      {schoolDescription}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-8">
                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          가입일
                        </p>

                        <p className="text-lg font-bold">
                          {user?.created_at?.slice(0, 10) || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          업적
                        </p>

                        <p className="text-lg font-bold">상위 {topPercent}%</p>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase text-slate-400">
                          연습 횟수
                        </p>

                        <p className="text-lg font-bold">{totalCount}회</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-slate-100 p-8 shadow-sm lg:col-span-4">
                <p className="mb-4 text-sm font-bold tracking-widest text-blue-600">
                  누적 연습 시간
                </p>

                <div className="mb-6 flex items-end gap-2">
                  <h2 className="text-5xl font-black">
                    {formatDuration(totalDuration)}
                  </h2>
                </div>

                <div className="mb-4 flex gap-2">
                  {languageDistribution.length > 0 ? (
                    languageDistribution.map((item) => (
                      <div
                        key={item.language}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-200 text-xs font-bold"
                      >
                        {getLanguageBadge(item.language)}
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-200 text-xs font-bold">
                        JS
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-200 text-xs font-bold">
                        PY
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-200 text-xs font-bold">
                        AI
                      </div>
                    </>
                  )}
                </div>

                <p className="text-sm text-slate-500">
                  총 {totalCount}회의 연습 기록을 기반으로 계산되었습니다.
                </p>
              </div>
            </section>

            <div className="mb-8">
              <AttendanceSection
                summary={attendanceSummary}
                loading={attendanceLoading}
              />
            </div>

            <section className="mb-8 grid gap-6 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <DailyQuestSection
                  quests={dailyQuests}
                  loading={dailyQuestLoading}
                  error={dailyQuestError}
                  onClaim={handleClaimDailyQuest}
                  claimingQuestId={claimingQuestId}
                />
              </div>

              <div className="rounded-3xl bg-white p-8 shadow-sm">
                <h3 className="mb-8 text-2xl font-extrabold">사용 언어</h3>

                <div
                  className="mx-auto mb-6 flex h-40 w-40 items-center justify-center rounded-full"
                  style={{
                    background:
                      languageDistribution.length > 0
                        ? "conic-gradient(#2563eb 0deg 160deg, #4f46e5 160deg 270deg, #f97316 270deg 360deg)"
                        : "conic-gradient(#e2e8f0 0deg 360deg)",
                  }}
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-black">
                      {languageDistribution.length}
                    </span>

                    <span className="text-xs font-bold text-slate-400">
                      집중 분야
                    </span>
                  </div>
                </div>

                <div className="space-y-3 text-sm font-bold">
                  {languageDistribution.length === 0 ? (
                    <p className="text-center text-sm text-slate-400">
                      아직 언어별 기록이 없습니다.
                    </p>
                  ) : (
                    languageDistribution.map((item) => (
                      <div key={item.language} className="flex justify-between">
                        <span>{item.language}</span>
                        <span className="text-slate-400">{item.percent}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 p-8 text-white shadow-xl">
                <div className="text-4xl">⚡</div>

                <div>
                  <p className="mb-2 text-sm uppercase tracking-widest text-blue-100">
                    최고 타이핑 속도
                  </p>

                  <h2 className="text-6xl font-black">
                    {Math.round(maxSpeed)}
                    <span className="ml-2 text-2xl">WPM</span>
                  </h2>
                </div>

                <button className="mt-8 rounded-2xl bg-white/20 py-3 font-bold transition hover:bg-white/30">
                  마일스톤 보기
                </button>
              </div>
            </section>

            <section className="mb-8 grid gap-6 md:grid-cols-4">
              <SummaryCard label="총 연습" value={`${totalCount}회`} />
              <SummaryCard
                label="평균 속도"
                value={`${Math.round(avgSpeed)} WPM`}
              />
              <SummaryCard
                label="평균 정확도"
                value={`${avgAccuracy.toFixed(1)}%`}
              />
              <SummaryCard
                label="입력 글자"
                value={`${totalChars.toLocaleString("ko-KR")}자`}
              />
            </section>

            <div className="mb-8">
              <AchievementSection
                achievements={achievements}
                loading={achievementLoading}
                error={achievementError}
                onClaim={handleClaimAchievement}
                claimingId={claimingAchievementId}
              />
            </div>

            <section>
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-3xl font-black">최근 세션</h3>

                <button className="font-bold text-blue-600">
                  전체 기록 보기
                </button>
              </div>

              <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px]">
                    <thead className="bg-slate-50 text-sm text-slate-400">
                      <tr>
                        <th className="px-6 py-4 text-left">날짜</th>
                        <th className="px-6 py-4 text-left">언어</th>
                        <th className="px-6 py-4 text-left">속도</th>
                        <th className="px-6 py-4 text-left">정확도</th>
                        <th className="px-6 py-4 text-right">XP</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recordsLoading ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-10 text-center text-sm font-semibold text-slate-500"
                          >
                            연습 기록을 불러오는 중입니다...
                          </td>
                        </tr>
                      ) : records.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-10 text-center text-sm font-semibold text-slate-500"
                          >
                            아직 연습 기록이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        records.slice(0, 8).map((record) => {
                          const language = getRecordLanguage(record);
                          const title = getRecordTitle(record);
                          const speed = getNumber(record.typing_speed);
                          const accuracy = getNumber(record.accuracy);
                          const xp = calculateXp(record);

                          return (
                            <tr
                              key={record.id}
                              className="border-t transition hover:bg-slate-50"
                            >
                              <td className="px-6 py-5">
                                <div className="flex flex-col">
                                  <span className="font-semibold">
                                    {formatDate(record.created_at)}
                                  </span>
                                  <span className="text-xs text-slate-400">
                                    {formatTime(record.created_at)}
                                  </span>
                                </div>
                              </td>

                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-xs font-black text-blue-700">
                                    {getLanguageBadge(language)}
                                  </div>

                                  <span className="max-w-[260px] truncate font-bold">
                                    {title}
                                  </span>
                                </div>
                              </td>

                              <td className="px-6 py-5 font-black">
                                {Math.round(speed)} WPM
                              </td>

                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <span className="font-bold">
                                    {accuracy.toFixed(1)}%
                                  </span>
                                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full rounded-full bg-indigo-600"
                                      style={{
                                        width: `${Math.min(100, accuracy)}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-5 text-right font-black text-blue-600">
                                +{xp} XP
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "practice-hub" && (
          <>
            {recordsError && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
                {recordsError}
              </div>
            )}

            <section className="mb-8 grid gap-6 md:grid-cols-4">
              <SummaryCard label="총 연습" value={`${totalCount}회`} />
              <SummaryCard
                label="평균 속도"
                value={`${Math.round(avgSpeed)} WPM`}
              />
              <SummaryCard
                label="평균 정확도"
                value={`${avgAccuracy.toFixed(1)}%`}
              />
              <SummaryCard
                label="누적 연습 시간"
                value={formatDuration(totalDuration)}
              />
            </section>

            <section className="mb-8 grid gap-6 lg:grid-cols-[1fr_0.85fr]">
              <div className="rounded-3xl bg-white p-8 shadow-sm">
                <p className="text-sm font-black uppercase tracking-widest text-blue-600">
                  Practice Summary
                </p>
                <h3 className="mt-2 text-3xl font-black text-slate-950">
                  연습 모드 기록
                </h3>
                <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">
                  지금까지 완료한 연습 모드 기록을 기준으로 속도, 정확도,
                  입력량을 확인할 수 있습니다.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-blue-50 p-5">
                    <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                      Best WPM
                    </p>
                    <p className="mt-2 text-3xl font-black text-slate-950">
                      {Math.round(maxSpeed)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                      Typed
                    </p>
                    <p className="mt-2 text-3xl font-black text-slate-950">
                      {totalChars.toLocaleString("ko-KR")}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                      Rank
                    </p>
                    <p className="mt-2 text-3xl font-black text-slate-950">
                      상위 {topPercent}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-8 shadow-sm">
                <p className="text-sm font-black uppercase tracking-widest text-blue-600">
                  Languages
                </p>
                <h3 className="mt-2 text-3xl font-black text-slate-950">
                  연습 언어
                </h3>

                <div className="mt-6 space-y-4">
                  {languageDistribution.length === 0 ? (
                    <p className="rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-slate-400">
                      아직 언어별 연습 기록이 없습니다.
                    </p>
                  ) : (
                    languageDistribution.map((item) => (
                      <div
                        key={item.language}
                        className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-xs font-black text-blue-700">
                              {getLanguageBadge(item.language)}
                            </span>
                            <span className="font-black text-slate-950">
                              {item.language}
                            </span>
                          </div>
                          <span className="font-black text-blue-600">
                            {item.percent}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-widest text-blue-600">
                    Practice History
                  </p>
                  <h3 className="mt-2 text-3xl font-black text-slate-950">
                    연습 기록
                  </h3>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-left">
                    <thead className="bg-slate-50 text-xs font-black uppercase tracking-widest text-slate-400">
                      <tr>
                        <th className="px-5 py-4">날짜</th>
                        <th className="px-5 py-4">문제</th>
                        <th className="px-5 py-4">속도</th>
                        <th className="px-5 py-4">정확도</th>
                        <th className="px-5 py-4">시간</th>
                        <th className="px-5 py-4 text-right">XP</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recordsLoading ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-sm font-semibold text-slate-500"
                          >
                            연습 기록을 불러오는 중입니다...
                          </td>
                        </tr>
                      ) : records.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-sm font-semibold text-slate-500"
                          >
                            아직 연습 기록이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        records.map((record) => {
                          const language = getRecordLanguage(record);
                          const title = getRecordTitle(record);
                          const speed = getNumber(record.typing_speed);
                          const accuracy = getNumber(record.accuracy);
                          const xp = calculateXp(record);

                          return (
                            <tr
                              key={record.id}
                              className="border-t border-slate-100 transition hover:bg-slate-50"
                            >
                              <td className="px-5 py-5">
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-900">
                                    {formatDate(record.created_at)}
                                  </span>
                                  <span className="mt-1 text-xs font-semibold text-slate-400">
                                    {formatTime(record.created_at)}
                                  </span>
                                </div>
                              </td>

                              <td className="px-5 py-5">
                                <div className="flex items-center gap-3">
                                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-xs font-black text-blue-700">
                                    {getLanguageBadge(language)}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate font-black text-slate-950">
                                      {title}
                                    </p>
                                    <p className="mt-1 text-xs font-semibold text-slate-400">
                                      {language}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-5 font-black text-slate-950">
                                {Math.round(speed)} WPM
                              </td>

                              <td className="px-5 py-5">
                                <div className="flex items-center gap-3">
                                  <span className="font-black text-slate-950">
                                    {accuracy.toFixed(1)}%
                                  </span>
                                  <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full rounded-full bg-blue-600"
                                      style={{
                                        width: `${Math.min(100, accuracy)}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-5 font-bold text-slate-600">
                                {formatDuration(record.duration)}
                              </td>

                              <td className="px-5 py-5 text-right font-black text-blue-600">
                                +{xp} XP
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "game-mode" && <BattleSection />}

        {activeTab === "inventory" && <InventorySection />}
      </main>
    </div>
  );
}

const SummaryCard = ({ label, value }) => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black text-slate-900">{value}</p>
    </div>
  );
};

// CodeDash Battle - 랭킹 API (단계 5-3 백엔드 연동)
// 백엔드 엔드포인트:
//   POST /battle/rankings — 랭킹 등록 (JWT 인증 필수)
//   GET  /battle/rankings?language=...&limit=10 — TOP N 조회 (인증 불필요)
// 단계 5-2의 localStorage rankingStorage.js (loadRankings/saveRanking)를 대체.

import axiosInstance from "./axiosInstance";

// 백엔드 응답 (snake_case) → 프론트 도메인 객체 (camelCase) 정규화
// 기존 rankingStorage.js의 항목 구조와 동일한 키 사용 → 컴포넌트 코드 변경 최소화
const normalizeRanking = (r) => ({
  id: r.id,
  nickname: r.nickname,
  language: r.language,
  botsKilled: r.bots_killed,
  peakCombo: r.peak_combo,
  peakWpm: r.peak_wpm,
  totalKeystrokes: r.total_keystrokes,
  accuracy: r.accuracy,
  duration: r.duration,
  createdAt: r.created_at,
});

// 새 랭킹 등록 (POST /battle/rankings) — JWT 토큰 자동 첨부 (axiosInstance 인터셉터)
// entry는 camelCase 프론트 객체 → snake_case로 변환해 전송
export const createRanking = async (entry) => {
  const payload = {
    nickname: entry.nickname,
    language: entry.language,
    bots_killed: entry.botsKilled,
    peak_combo: entry.peakCombo,
    peak_wpm: entry.peakWpm,
    total_keystrokes: entry.totalKeystrokes,
    accuracy: entry.accuracy,
    duration: entry.duration,
  };
  const response = await axiosInstance.post("/battle/rankings", payload);
  return normalizeRanking(response.data);
};

// TOP N 조회 (GET /battle/rankings) — 인증 불필요
// language 옵셔널 (지정 시 언어 필터, 미지정 시 전체 통합)
// limit 기본 10 (백엔드도 10, 최대 100)
export const getRankings = async (language, limit = 10) => {
  const params = { limit };
  if (language) params.language = language;
  const response = await axiosInstance.get("/battle/rankings", { params });
  return response.data.map(normalizeRanking);
};


// ===== 단계 5-4: 마이페이지 배틀 섹션 =====

// snake_case → camelCase 정규화 (기존 normalizeRanking과 동일 패턴)
const normalizeMyStats = (s) => ({
  totalChallenges: s.total_challenges,
  maxBotsDefeated: s.max_bots_defeated,
  maxCombo: s.max_combo,
  maxWpm: s.max_wpm,
});

const normalizeMyRanking = (r) => ({
  language: r.language,
  myRank: r.my_rank,
  totalPlayers: r.total_players,
  percentile: r.percentile,
  bestBotsDefeated: r.best_bots_defeated,
  bestWpm: r.best_wpm,
  bestCombo: r.best_combo,
});

const normalizeMyRecent = (r) => ({
  id: r.id,
  language: r.language,
  botsDefeated: r.bots_defeated,
  peakWpm: r.peak_wpm,
  peakCombo: r.peak_combo,
  createdAt: r.created_at,
  isPersonalBest: r.is_personal_best,
});

// 본인 배틀 통계 (GET /battle/my-stats) — JWT 자동 첨부 (axiosInstance 인터셉터)
export const getMyBattleStats = async () => {
  const response = await axiosInstance.get("/battle/my-stats");
  return normalizeMyStats(response.data);
};

// 본인 언어별 순위 (GET /battle/my-rankings) — 3개 언어 배열 (도전 안 한 언어도 포함, myRank=null)
export const getMyBattleRankings = async () => {
  const response = await axiosInstance.get("/battle/my-rankings");
  return response.data.map(normalizeMyRanking);
};

// 본인 최근 도전 N개 (GET /battle/my-recent?limit=N) — 기본 5개
export const getMyRecentBattles = async (limit = 5) => {
  const response = await axiosInstance.get("/battle/my-recent", {
    params: { limit },
  });
  return response.data.map(normalizeMyRecent);
};

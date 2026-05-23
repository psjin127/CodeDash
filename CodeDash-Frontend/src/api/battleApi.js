// CodeDash Battle - 랭킹 API
// 백엔드 엔드포인트:
//   POST /battle/rankings — 랭킹 등록 (JWT 인증 필수)
//   GET  /battle/rankings?language=...&limit=10 — 언어별 TOP N 조회
//   GET  /battle/rankings?limit=10 — 전체 통합 TOP N 조회

import axiosInstance from "./axiosInstance";

// 백엔드 응답 snake_case → 프론트 camelCase 정규화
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

// 새 랭킹 등록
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

// 언어별 TOP N 조회
// language 지정 시 해당 언어만 조회
export const getRankings = async (language, limit = 10) => {
  const params = { limit };

  if (language) {
    params.language = language;
  }

  const response = await axiosInstance.get("/battle/rankings", { params });
  return response.data.map(normalizeRanking);
};

// 통합 TOP N 조회
// language를 보내지 않으면 백엔드에서 전체 랭킹으로 조회됨
export const getIntegratedRankings = async (limit = 10) => {
  const response = await axiosInstance.get("/battle/rankings", {
    params: { limit },
  });

  return response.data.map(normalizeRanking);
};

// ===== 마이페이지 배틀 섹션 =====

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

// 본인 배틀 통계
export const getMyBattleStats = async () => {
  const response = await axiosInstance.get("/battle/my-stats");
  return normalizeMyStats(response.data);
};

// 본인 언어별 순위
export const getMyBattleRankings = async () => {
  const response = await axiosInstance.get("/battle/my-rankings");
  return response.data.map(normalizeMyRanking);
};

// 본인 최근 도전 N개
export const getMyRecentBattles = async (limit = 5) => {
  const response = await axiosInstance.get("/battle/my-recent", {
    params: { limit },
  });

  return response.data.map(normalizeMyRecent);
};
// CodeDash Battle - 랭킹 등수표 localStorage 헬퍼
// 단계 5-2에서 신설. localStorage에 통합 등수표 (TOP 10) 저장·조회.
// 단계 5-3에서 백엔드 마이그레이션 후 이 파일 폐기 예정.
//
// 데이터 구조:
//   battle.rankings    = JSON.stringify([{ id, nickname, language, botsKilled,
//                                          peakCombo, peakWpm, totalKeystrokes,
//                                          accuracy, duration, timestamp }, ...])
//   battle.lastNickname = "닉네임" — 다음 세션 자동 입력 용

const STORAGE_KEY = "battle.rankings";
const LAST_NICKNAME_KEY = "battle.lastNickname";
const MAX_ENTRIES = 10;

// 정렬: botsKilled desc → 동률 시 peakWpm desc (BATTLE_GAME.md 정렬 기준)
const sortRankings = (arr) =>
  [...arr].sort((a, b) => {
    if (b.botsKilled !== a.botsKilled) return b.botsKilled - a.botsKilled;
    return b.peakWpm - a.peakWpm;
  });

// 등수표 전체 로드 (정렬된 상태로 반환). 잘못된 데이터/파싱 실패 시 빈 배열.
export const loadRankings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return sortRankings(arr);
  } catch {
    return [];
  }
};

// 새 항목 저장 → 정렬 → TOP MAX_ENTRIES만 유지 → 결과 배열 반환
// 반환된 배열을 UI에서 즉시 표시 (read-after-write 보장)
export const saveRanking = (entry) => {
  const current = loadRankings();
  const next = sortRankings([...current, entry]).slice(0, MAX_ENTRIES);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage 가득 찼거나 비활성 — 저장 실패해도 UI는 next로 표시 가능
  }
  return next;
};

// 마지막 사용 닉네임 조회 (다음 세션 자동 입력 용)
export const getLastNickname = () => {
  try {
    return localStorage.getItem(LAST_NICKNAME_KEY) || "";
  } catch {
    return "";
  }
};

// 마지막 사용 닉네임 갱신 (등록 성공 시 호출)
export const setLastNickname = (nickname) => {
  try {
    localStorage.setItem(LAST_NICKNAME_KEY, nickname);
  } catch {
    // 무시
  }
};

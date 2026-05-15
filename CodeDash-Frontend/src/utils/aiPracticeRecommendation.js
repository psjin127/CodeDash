const DEFAULT_RECOMMENDATION = {
  language: "C",
  difficulty: "Easy",
  reason: "아직 충분한 연습 기록이 없습니다.",
  message:
    "기본 문법과 특수기호에 익숙해질 수 있도록 C언어 Easy 난이도 연습을 추천합니다.",
  stats: null,
  isFallback: true,
};

const normalizeLanguage = (language) => {
  if (!language) return null;

  const value = String(language).trim();
  const lower = value.toLowerCase();

  if (lower === "c" || lower === "c언어") return "C";
  if (lower === "python" || lower === "py") return "Python";
  if (lower === "java") return "Java";
  if (lower === "javascript" || lower === "js") return "JavaScript";

  return value;
};

const extractLanguageFromRecord = (record) => {
  return normalizeLanguage(
    record.language ||
      record.text?.language ||
      record.practice_text?.language ||
      record.practiceText?.language ||
      record.text_language
  );
};

const getRecommendedDifficulty = ({ avgAccuracy, avgWpm }) => {
  if (avgAccuracy < 80) return "Easy";
  if (avgAccuracy < 90) return "Normal";
  if (avgWpm < 40) return "Normal";
  return "Hard";
};

const formatNumber = (value) => {
  return Number(value || 0).toFixed(1);
};

export const buildAIPracticeRecommendation = (records = []) => {
  if (!Array.isArray(records) || records.length === 0) {
    return DEFAULT_RECOMMENDATION;
  }

  const languageStats = {};

  records.forEach((record) => {
    const language = extractLanguageFromRecord(record);
    if (!language) return;

    if (!languageStats[language]) {
      languageStats[language] = {
        language,
        count: 0,
        totalAccuracy: 0,
        totalWpm: 0,
        bestAccuracy: 0,
        bestWpm: 0,
      };
    }

    const accuracy = Number(record.accuracy || 0);
    const wpm = Number(record.typing_speed || record.wpm || 0);

    languageStats[language].count += 1;
    languageStats[language].totalAccuracy += accuracy;
    languageStats[language].totalWpm += wpm;
    languageStats[language].bestAccuracy = Math.max(
      languageStats[language].bestAccuracy,
      accuracy
    );
    languageStats[language].bestWpm = Math.max(
      languageStats[language].bestWpm,
      wpm
    );
  });

  const stats = Object.values(languageStats).map((item) => ({
    ...item,
    avgAccuracy: item.count > 0 ? item.totalAccuracy / item.count : 0,
    avgWpm: item.count > 0 ? item.totalWpm / item.count : 0,
  }));

  if (stats.length === 0) {
    return DEFAULT_RECOMMENDATION;
  }

  const weakestByAccuracy = [...stats].sort((a, b) => {
    if (a.avgAccuracy !== b.avgAccuracy) {
      return a.avgAccuracy - b.avgAccuracy;
    }
    return a.avgWpm - b.avgWpm;
  })[0];

  const difficulty = getRecommendedDifficulty({
    avgAccuracy: weakestByAccuracy.avgAccuracy,
    avgWpm: weakestByAccuracy.avgWpm,
  });

  const reason = `${weakestByAccuracy.language}의 평균 정확도가 ${formatNumber(
    weakestByAccuracy.avgAccuracy
  )}%로 가장 낮게 나타났습니다.`;

  let message = `${weakestByAccuracy.language} 코드 구조와 자주 등장하는 문법에 익숙해질 수 있는 ${difficulty} 난이도 맞춤형 연습 코드를 추천합니다.`;

  if (weakestByAccuracy.avgAccuracy < 80) {
    message = `${weakestByAccuracy.language}의 정확도가 낮은 편이므로, 기본 문법과 괄호·세미콜론 같은 코드 입력에 익숙해질 수 있는 Easy 난이도 연습을 추천합니다.`;
  } else if (weakestByAccuracy.avgWpm < 40) {
    message = `${weakestByAccuracy.language}의 정확도는 어느 정도 유지되고 있지만 타자 속도가 낮게 나타났습니다. 코드 구조에 익숙해질 수 있는 Normal 난이도 연습을 추천합니다.`;
  }

  return {
    language: weakestByAccuracy.language,
    difficulty,
    reason,
    message,
    stats: {
      count: weakestByAccuracy.count,
      avgAccuracy: Number(weakestByAccuracy.avgAccuracy.toFixed(1)),
      avgWpm: Number(weakestByAccuracy.avgWpm.toFixed(1)),
      bestAccuracy: Number(weakestByAccuracy.bestAccuracy.toFixed(1)),
      bestWpm: Number(weakestByAccuracy.bestWpm.toFixed(1)),
    },
    isFallback: false,
  };
};
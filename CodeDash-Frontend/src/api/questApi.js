import axiosInstance from "./axiosInstance";

export const getTodayDailyQuests = async () => {
  const response = await axiosInstance.get("/daily-quests/today");
  return response.data;
};

export const claimDailyQuestReward = async (userDailyQuestId) => {
  const response = await axiosInstance.post(
    `/daily-quests/${userDailyQuestId}/claim`
  );
  return response.data;
};

export const getAchievements = async () => {
  const response = await axiosInstance.get("/achievements");
  return response.data;
};

export const claimAchievementReward = async (userAchievementId) => {
  const response = await axiosInstance.post(
    `/achievements/${userAchievementId}/claim`
  );
  return response.data;
};

export const getMyAttendance = async () => {
  const response = await axiosInstance.get("/attendance/me");
  return response.data;
};
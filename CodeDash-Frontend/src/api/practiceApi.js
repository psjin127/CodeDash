import axiosInstance from "./axiosInstance";

export const getTexts = async ({ language, difficulty }) => {
  const params = { language };

  if (difficulty) {
    params.difficulty = difficulty;
  }

  const response = await axiosInstance.get("/texts", { params });
  return response.data;
};

export const getTextDetail = async (textId) => {
  const response = await axiosInstance.get(`/texts/${textId}`);
  return response.data;
};
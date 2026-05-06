import axiosInstance from "./axiosInstance";

export const explainRecord = async (recordId) => {const response = await axiosInstance.post("/ai/explain-record", {
record_id: recordId,
});
return response.data;
};
export const createCustomPractice = async ({ language, difficulty, topic }) => {
const response = await axiosInstance.post("/ai/custom-practice", {
language,
difficulty,
topic,
});
return response.data;
};
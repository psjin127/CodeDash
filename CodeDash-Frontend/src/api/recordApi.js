import axiosInstance from "./axiosInstance";

export const createRecord = async (payload) => {
  const response = await axiosInstance.post("/records", payload);
  return response.data;
};

export const getRecordDetail = async (recordId) => {
  const response = await axiosInstance.get(`/records/${recordId}`);
  return response.data;
};
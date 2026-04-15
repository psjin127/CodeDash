import axiosInstance from "./axiosInstance";

export const login = async ({ username, password }) => {
  const formData = new URLSearchParams();
  formData.append("username", username);
  formData.append("password", password);

  const response = await axiosInstance.post("/login", formData, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return response.data;
};

export const signup = async (payload) => {
  const response = await axiosInstance.post("/signup", payload);
  return response.data;
};

export const getMyProfile = async () => {
  const response = await axiosInstance.get("/users/me");
  return response.data;
};
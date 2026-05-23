export const addPointsApi = async (amount) => {
  const response = await fetch(
    `http://127.0.0.1:8000/users/add-points?amount=${amount}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("codedash_access_token")}`,
      },
    }
  );

  return await response.json();
};
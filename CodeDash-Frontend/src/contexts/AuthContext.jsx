import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getMyProfile, login as loginApi } from "../api/authApi";
import { getToken, removeToken, saveToken } from "../utils/token";
import { addPointsApi } from "../api/pointApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(getToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const profile = await getMyProfile();
      setUser(profile);
    } catch (error) {
      removeToken();
      setAccessToken(null);
      setUser(null);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (accessToken) {
        await fetchMe();
      }
      setLoading(false);
    };

    bootstrap();
  }, [accessToken]);

  const login = async ({ username, password }) => {
    const data = await loginApi({ username, password });
    saveToken(data.access_token);
    setAccessToken(data.access_token);
    const profile = await getMyProfile();
    setUser(profile);
  };

  const logout = () => {
    removeToken();
    setAccessToken(null);
    setUser(null);
  };

  const addPoints = async (amount) => {
    const data = await addPointsApi(amount);

    setUser((prev) => ({
      ...prev,
     points: data.points,
   }));
  };

  const value = useMemo(
    () => ({
      accessToken,
      user,
      loading,
      isAuthenticated: !!accessToken,
      login,
      logout,
      addPoints,
    }),
    [accessToken, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
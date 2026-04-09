import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api, { setToken } from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      // ✅ FIX: vérifier si un token existe avant de tenter le refresh
      // pour éviter les 401 inutiles au démarrage
      const hasCookie = document.cookie.includes("refresh_token");

      if (!hasCookie) {
        setToken(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        const res = await api.post(
          "/auth/refresh/",
          {},
          { withCredentials: true },
        );
        if (res.data && res.data.access) {
          setToken(res.data.access);
          const userRes = await api.get("/auth/users/me/");
          setUser(userRes.data);
          setIsAuthenticated(true);
        } else {
          setToken(null);
          setIsAuthenticated(false);
        }
      } catch {
        setToken(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const response = await api.post(
      "/auth/login/",
      { email, password },
      { withCredentials: true },
    );
    if (response.data && !response.data.error) {
      setToken(response.data.access_token || response.data.access);
      setUser(response.data.user);
      setIsAuthenticated(true);
    }
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout/", {}, { withCredentials: true });
    } catch (e) {
      console.error(e);
    } finally {
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const register = async (data) => {
    const response = await api.post("/auth/register/", data);
    return response.data;
  };

  const refreshToken = useCallback(async () => {
    try {
      const res = await api.post(
        "/auth/refresh/",
        {},
        { withCredentials: true },
      );
      if (res.data && res.data.access) {
        setToken(res.data.access);
        return res.data.access;
      }
    } catch {
      setToken(null);
      setIsAuthenticated(false);
    }
    return null;
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get("/auth/users/me/");
      if (res.data) {
        setUser(res.data);
        return res.data;
      }
    } catch (err) {
      console.error("Failed to refresh user:", err);
    }
    return null;
  }, []);

  const value = {
    user,
    setUser,
    isAuthenticated,
    isLoading,
    login,
    logout,
    register,
    refreshToken,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

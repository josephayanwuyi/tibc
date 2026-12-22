import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    if (!getAccessToken() && !getRefreshToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await apiRequest("/auth/me/", { auth: true });
      setUser(me);
    } catch {
      clearAuthTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async ({ email, password, rememberMe = true }) => {
    const data = await apiRequest("/auth/login/", {
      method: "POST",
      body: { email, password, remember_me: rememberMe },
    });
    setAuthTokens({ access: data.access, refresh: data.refresh }, rememberMe);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    const refresh = getRefreshToken();
    try {
      await apiRequest("/auth/logout/", {
        method: "POST",
        auth: true,
        body: { refresh },
      });
    } catch {
      // Clear local session regardless
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

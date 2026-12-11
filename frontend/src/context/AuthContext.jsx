import { createContext, useContext, useMemo, useState } from "react";
import { api, clearSession, saveSession } from "../services/api.js";

const AuthContext = createContext(null);

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("recipehub_user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const authenticate = (payload) => {
    const sessionUser = payload.user || { username: payload.username };
    saveSession({ ...payload, user: sessionUser });
    setUser(sessionUser);
  };

  const login = async (credentials) => {
    const result = await api.login(credentials);
    authenticate({ ...result, user: { username: credentials.username } });
  };

  const register = async (details) => {
    const result = await api.register(details);
    authenticate(result);
  };

  const logout = async () => {
    const refresh = localStorage.getItem("recipehub_refresh");
    try {
      if (refresh) await api.logout(refresh);
    } finally {
      clearSession();
      setUser(null);
    }
  };

  const value = useMemo(() => ({ user, login, register, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

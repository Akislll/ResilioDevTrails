import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    token: localStorage.getItem("resilio_token"),
    user: null,
    policy: null,
    loading: true
  });

  useEffect(() => {
    async function loadMe() {
      if (!auth.token) {
        setAuth((prev) => ({ ...prev, loading: false }));
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        setAuth((prev) => ({ ...prev, user: data.user, policy: data.policy, loading: false }));
      } catch {
        localStorage.removeItem("resilio_token");
        setAuth({ token: null, user: null, policy: null, loading: false });
      }
    }
    loadMe();
  }, [auth.token]);

  const value = useMemo(
    () => ({
      ...auth,
      async login(form) {
        const { data } = await api.post("/auth/login", form);
        localStorage.setItem("resilio_token", data.token);
        setAuth({ token: data.token, user: data.user, policy: data.policy, loading: false });
        return data;
      },
      async register(form) {
        const { data } = await api.post("/auth/register", form);
        localStorage.setItem("resilio_token", data.token);
        setAuth({ token: data.token, user: data.user, policy: data.policy, loading: false });
        return data;
      },
      logout() {
        localStorage.removeItem("resilio_token");
        setAuth({ token: null, user: null, policy: null, loading: false });
      },
      updatePolicy(policy) {
        setAuth((prev) => ({ ...prev, policy }));
      }
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

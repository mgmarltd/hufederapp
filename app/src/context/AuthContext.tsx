import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { User } from '../types';
import * as authApi from '../api/auth';
import { getToken, setToken, ApiError } from '../api/client';

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const t = await getToken();
        if (!t) return;
        const me = await authApi.fetchMe();
        setUser(me);
      } catch (e) {
        await setToken(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const u = await authApi.login(email, password);
    setUser(u);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const refresh = async () => {
    const me = await authApi.fetchMe();
    setUser(me);
  };

  const value = useMemo<AuthState>(() => ({ user, loading, login, logout, refresh }), [user, loading]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside provider');
  return v;
}

export { ApiError };

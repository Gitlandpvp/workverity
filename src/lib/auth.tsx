import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from './api';
import type { Profile } from './types';

type AuthState = {
  loading: boolean;
  userId: string | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  async function loadProfile(uid: string | null) {
    if (!uid) {
      setProfile(null);
      return;
    }
    // El trigger de Supabase puede tardar un instante en crear el perfil tras el registro.
    let p = await api.getProfile(uid);
    if (!p) {
      await new Promise((r) => setTimeout(r, 600));
      p = await api.getProfile(uid);
    }
    setProfile(p);
  }

  useEffect(() => {
    let active = true;

    (async () => {
      const uid = await api.getSessionUserId();
      if (!active) return;
      setUserId(uid);
      await loadProfile(uid);
      setLoading(false);
    })();

    const unsub = api.onAuthChange(async (uid) => {
      setUserId(uid);
      await loadProfile(uid);
      setLoading(false);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      userId,
      profile,
      refreshProfile: () => loadProfile(userId),
      signOut: () => api.signOut(),
    }),
    [loading, userId, profile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}

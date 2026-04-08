import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadSession, saveSession, clearSession } from '../utils/storage';

type AuthState = {
  isReady: boolean;
  isSignedIn: boolean;
  email: string | null;
};

type AuthContextValue = AuthState & {
  signIn: (email: string, _password: string) => Promise<void>;
  signUp: (name: string, email: string, _password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const s = await loadSession();
      if (!cancelled) {
        setIsSignedIn(s.isSignedIn);
        setEmail(s.email);
        setIsReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (e: string, _password: string) => {
    const trimmed = e.trim().toLowerCase();
    await saveSession({ isSignedIn: true, email: trimmed });
    setEmail(trimmed);
    setIsSignedIn(true);
  }, []);

  const signUp = useCallback(async (_name: string, e: string, _password: string) => {
    const trimmed = e.trim().toLowerCase();
    await saveSession({ isSignedIn: true, email: trimmed });
    setEmail(trimmed);
    setIsSignedIn(true);
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setEmail(null);
    setIsSignedIn(false);
  }, []);

  const value = useMemo(
    () => ({ isReady, isSignedIn, email, signIn, signUp, signOut }),
    [isReady, isSignedIn, email, signIn, signUp, signOut]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
}

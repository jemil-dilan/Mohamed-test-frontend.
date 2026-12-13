"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

import { getProfile, login as loginRequest, register as registerRequest } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

const TOKEN_KEY = "comptoir.token";
const USER_KEY = "comptoir.user";

interface AuthContextValue {
  user: SessionUser | null;
  token: string | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<SessionUser>;
  signUp: (email: string, password: string, confirmPassword: string) => Promise<SessionUser>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split(".")[1];
    if (!payload) return true;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const claims = JSON.parse(atob(padded)) as { exp?: number };
    return typeof claims.exp === "number" ? claims.exp * 1000 <= Date.now() : false;
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  // Restaure la session au chargement, en ignorant un jeton déjà expiré.
  useEffect(() => {
    const storedToken = window.localStorage.getItem(TOKEN_KEY);
    const storedUser = window.localStorage.getItem(USER_KEY);

    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as SessionUser;
        if (!isTokenExpired(storedToken)) {
          setToken(storedToken);
          setUser(parsed);
        } else {
          window.localStorage.removeItem(TOKEN_KEY);
          window.localStorage.removeItem(USER_KEY);
        }
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(USER_KEY);
      }
    }
    setReady(true);
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }, []);

  // L'API renvoie 401 quand le jeton a expiré : on nettoie et on redirige.
  useEffect(() => {
    const handleExpired = () => {
      signOut();
      router.replace("/login?expired=1");
    };
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, [router, signOut]);

  // L'API renvoie un jeton puis un profil séparé (GET /me) : on les assemble en session.
  const startSession = useCallback(
    async (email: string, password: string): Promise<SessionUser> => {
      const { accessToken } = await loginRequest(email, password);
      const profile = await getProfile(accessToken);
      const sessionUser: SessionUser = { email: profile.email, role: profile.role };
      window.localStorage.setItem(TOKEN_KEY, accessToken);
      window.localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
      setToken(accessToken);
      setUser(sessionUser);
      return sessionUser;
    },
    [],
  );

  const signIn = useCallback(
    (email: string, password: string) => startSession(email, password),
    [startSession],
  );

  const signUp = useCallback(
    async (email: string, password: string, confirmPassword: string) => {
      await registerRequest(email, password, confirmPassword);
      return startSession(email, password);
    },
    [startSession],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, ready, signIn, signUp, signOut }),
    [user, token, ready, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider");
  }
  return context;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ApiError } from "@/lib/api-client";
import { getCurrentUser, type AuthUser } from "@/lib/auth-api";

type AuthStatus = "loading" | "authenticated" | "anonymous" | "error";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  refresh: () => Promise<AuthUser | null>;
};

type SessionResult = {
  user: AuthUser | null;
  status: "authenticated" | "anonymous";
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function requestSession(): Promise<SessionResult> {
  try {
    const user = await getCurrentUser();
    return { user, status: "authenticated" };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { user: null, status: "anonymous" };
    }

    throw error;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refresh = useCallback(async () => {
    try {
      const session = await requestSession();
      setUser(session.user);
      setStatus(session.status);
      return session.user;
    } catch (error) {
      setUser(null);
      setStatus("error");
      throw error;
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    void requestSession().then(
      (session) => {
        if (!isActive) return;

        setUser(session.user);
        setStatus(session.status);
      },
      () => {
        if (!isActive) return;

        setUser(null);
        setStatus("error");
      },
    );

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}

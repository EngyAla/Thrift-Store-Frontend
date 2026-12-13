"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authService } from "@/services/auth.service";
import { SESSION_EXPIRED_EVENT } from "@/services/api-client";
import { invalidateApiCache } from "@/lib/api-cache";
import type { User } from "@/types/auth";

type SessionStatus = "loading" | "authenticated" | "anonymous";

interface SessionContextValue {
  status: SessionStatus;
  user: User | null;
  refresh: () => Promise<User | null>;
  setUser: (user: User) => void;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUserState] = useState<User | null>(null);

  const refresh = useCallback(async () => {
    try {
      const { user: currentUser } = await authService.currentUser();
      setUserState(currentUser);
      setStatus(currentUser ? "authenticated" : "anonymous");
      return currentUser;
    } catch {
      setUserState(null);
      setStatus("anonymous");
      return null;
    }
  }, []);

  const setUser = useCallback((nextUser: User) => {
    setUserState(nextUser);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      invalidateApiCache();
      setUserState(null);
      setStatus("anonymous");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onExpired = () => {
      invalidateApiCache();
      setUserState(null);
      setStatus("anonymous");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const value = useMemo(
    () => ({ status, user, refresh, setUser, signOut }),
    [status, user, refresh, setUser, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside a SessionProvider.");
  return context;
}

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, callApi, isSessionError } from "../data/api";
import { clearSession, readSession, saveSession, SESSION_STORAGE_KEY } from "../data/session";
import type { User } from "../data/types";
import { AuthContext, type AuthStatus, type AuthValue } from "./AuthContext";

function base64ToBytes(base64: string) {
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

/** Holds the login state for the whole site. Wrap the router with it (see main.tsx). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() => (readSession() ? "checking" : "signedOut"));
  const [user, setUser] = useState<User | null>(() => readSession()?.user ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const lessonKey = useRef<Promise<CryptoKey> | null>(null);

  const signOutLocally = useCallback((message: string | null) => {
    clearSession();
    lessonKey.current = null;
    setUser(null);
    setStatus("signedOut");
    setNotice(message);
  }, []);

  const handleError = useCallback(
    (error: unknown) => {
      if (isSessionError(error)) signOutLocally(error.message);
    },
    [signOutLocally],
  );

  // On page load: check the saved session with the backend (one device, plan, blocked…).
  useEffect(() => {
    const saved = readSession();
    if (!saved) return;
    let cancelled = false;
    callApi<{ user: User }>("me", { token: saved.token })
      .then(({ user: fresh }) => {
        if (cancelled) return;
        saveSession({ token: saved.token, user: fresh });
        setUser(fresh);
        setStatus("signedIn");
      })
      .catch((error) => {
        if (cancelled) return;
        if (isSessionError(error)) signOutLocally(error.message);
        // Offline or server hiccup: keep the saved user; lessons will ask the server again.
        else setStatus("signedIn");
      });
    return () => {
      cancelled = true;
    };
  }, [signOutLocally]);

  // Logging in or out in one tab updates the other tabs.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== SESSION_STORAGE_KEY) return;
      const saved = readSession();
      lessonKey.current = null;
      setUser(saved?.user ?? null);
      setStatus(saved ? "signedIn" : "signedOut");
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await callApi<{ token: string; user: User }>("login", { email, password });
    saveSession(result);
    lessonKey.current = null;
    setUser(result.user);
    setNotice(null);
    setStatus("signedIn");
  }, []);

  const logout = useCallback(async () => {
    const saved = readSession();
    signOutLocally(null);
    if (saved) await callApi("logout", { token: saved.token }).catch(() => undefined);
  }, [signOutLocally]);

  const token = useCallback(() => readSession()?.token ?? null, []);

  const getLessonKey = useCallback(() => {
    if (!lessonKey.current) {
      const saved = readSession();
      lessonKey.current = (async () => {
        if (!saved) throw new ApiError("SESSION_INVALID", "Please log in to open this lesson.");
        const { key } = await callApi<{ key: string }>("lessonKey", { token: saved.token });
        return crypto.subtle.importKey("raw", base64ToBytes(key), "AES-GCM", false, ["decrypt"]);
      })();
      lessonKey.current.catch(() => (lessonKey.current = null));
    }
    return lessonKey.current;
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ status, user, notice, login, logout, token, getLessonKey, handleError }),
    [status, user, notice, login, logout, token, getLessonKey, handleError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

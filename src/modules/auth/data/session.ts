import type { User } from "./types";

/** The session token and the last known user, kept in localStorage so a reload stays signed in. */
const STORAGE_KEY = "codeconfidence.session";

export interface StoredSession {
  token: string;
  user: User;
}

export function readSession(): StoredSession | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export const SESSION_STORAGE_KEY = STORAGE_KEY;

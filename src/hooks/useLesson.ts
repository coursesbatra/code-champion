import { useEffect, useState } from "react";
import { loadLesson } from "../content";
import type { Lesson } from "../types/lesson";

type LessonState = { status: "loading" } | { status: "ready"; lesson: Lesson } | { status: "error"; error: unknown };

/** Loads (and in a build, decrypts) a lesson. Pass enabled = false to skip loading, e.g. when logged out. */
export function useLesson(
  languageId: string,
  projectId: string,
  getKey: () => Promise<CryptoKey>,
  enabled: boolean,
): LessonState {
  const [state, setState] = useState<LessonState>({ status: "loading" });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setState({ status: "loading" });
    loadLesson(languageId, projectId, getKey)
      .then((lesson) => !cancelled && setState({ status: "ready", lesson }))
      .catch((error: unknown) => !cancelled && setState({ status: "error", error }));
    return () => {
      cancelled = true;
    };
  }, [languageId, projectId, getKey, enabled]);

  return state;
}

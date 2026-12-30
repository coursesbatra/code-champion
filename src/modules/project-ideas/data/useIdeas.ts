import { useCallback, useEffect, useState } from "react";
import { callApi } from "../../auth";
import type { ProjectIdea } from "./types";

/** Loads the ideas when the page opens. ideas is null until the first answer. */
export function useIdeas() {
  const [ideas, setIdeas] = useState<ProjectIdea[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      setIdeas((await callApi<{ items: ProjectIdea[] }>("projectIdeas")).items);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { ideas, loading, failed, load };
}

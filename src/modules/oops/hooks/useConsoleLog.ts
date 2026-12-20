import { useCallback, useState } from "react";

export type LogKind = "code" | "out" | "error";
export interface LogLine {
  id: number;
  kind: LogKind;
  text: string;
}

let nextId = 0;

/** The fake console under each visualization: keeps the last `max` lines. */
export function useConsoleLog(max = 6) {
  const [lines, setLines] = useState<LogLine[]>([]);

  const log = useCallback(
    (text: string, kind: LogKind = "out") =>
      setLines((current) => [...current, { id: nextId++, kind, text }].slice(-max)),
    [max],
  );
  const clear = useCallback(() => setLines([]), []);

  return { lines, log, clear };
}

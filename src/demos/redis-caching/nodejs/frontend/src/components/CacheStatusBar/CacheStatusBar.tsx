import type { CacheStatus, ReadInfo } from "../../types/task";
import { Button } from "../Button/Button";
import styles from "./CacheStatusBar.module.css";

interface CacheStatusBarProps {
  /** null = nothing read since the last change. */
  readInfo: ReadInfo | null;
  onReload: () => void;
}

const MESSAGES: Record<CacheStatus, string> = {
  HIT: "⚡ HIT: from Redis",
  MISS: "🍃 MISS: from MongoDB, now saved in Redis",
  BYPASS: "⚠️ BYPASS: from MongoDB, Redis is not available",
};

/** Shows where the last list came from and how long it took. */
export function CacheStatusBar({ readInfo, onReload }: CacheStatusBarProps) {
  return (
    <div className={styles.bar}>
      <span role="status">
        {readInfo ? `${MESSAGES[readInfo.cache]} (${readInfo.ms} ms)` : "No read since the last change. Click Reload."}
      </span>
      <Button type="button" variant="secondary" onClick={onReload}>
        Reload
      </Button>
    </div>
  );
}

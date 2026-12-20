import type { CSSProperties } from "react";
import styles from "./Watermark.module.css";

/** A faint, repeated brand name over members content. */
export function Watermark({ text }: { text: string }) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180">` +
    `<text x="0" y="110" transform="rotate(-24 160 90)" font-family="sans-serif" font-size="14" fill="#888">` +
    text.replace(/[<>&"]/g, "") +
    `</text></svg>`;

  return (
    <div
      className={styles.watermark}
      aria-hidden
      style={{ "--watermark": `url("data:image/svg+xml,${encodeURIComponent(svg)}")` } as CSSProperties}
    />
  );
}

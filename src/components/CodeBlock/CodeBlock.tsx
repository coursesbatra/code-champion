import { useEffect, useState } from "react";
import styles from "./CodeBlock.module.css";
import { highlight } from "./highlighter";

interface CodeBlockProps {
  code: string;
  file?: string;
  /** Any Shiki language: ts, tsx, css, java, python, sql, json, yaml, bash ("terminal")... */
  language?: string;
}

export function CodeBlock({ code, file, language }: CodeBlockProps) {
  const text = code.trimEnd();
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setHtml(null);
    highlight(text, language)
      .then((result) => {
        if (!cancelled) setHtml(result);
      })
      .catch(() => {
        // If highlighting fails, the plain code below is still shown.
      });
    return () => {
      cancelled = true;
    };
  }, [text, language]);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={styles.block}>
      <div className={styles.header}>
        <span className={styles.file}>{file ?? "code"}</span>
        <div className={styles.actions}>
          {language && <span className={styles.language}>{language}</span>}
          <button type="button" className={styles.copy} onClick={copy}>
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
      </div>

      {html ? (
        <div className={styles.code} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className={styles.code}>
          <pre>
            <code>{text}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

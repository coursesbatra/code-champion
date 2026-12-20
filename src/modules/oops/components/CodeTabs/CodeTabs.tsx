import { useState } from "react";
import { CodeBlock } from "../../../../components/CodeBlock";
import { cx } from "../../../../utils/cx";
import { CODE_LANGUAGES, type CodeLanguage } from "../../data";
import styles from "./CodeTabs.module.css";

/** The same example in TypeScript, Java, Python and C#, one tab each. */
export function CodeTabs({ code }: { code: Record<CodeLanguage, string> }) {
  const [active, setActive] = useState<CodeLanguage>("typescript");
  const language = CODE_LANGUAGES.find((item) => item.id === active) ?? CODE_LANGUAGES[0];

  return (
    <div className={styles.wrapper}>
      <div className={styles.tabs} role="tablist" aria-label="Code language">
        {CODE_LANGUAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active}
            className={cx(styles.tab, item.id === active && styles.active)}
            onClick={() => setActive(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <CodeBlock code={code[active]} file={language.file} language={language.shiki} />
    </div>
  );
}

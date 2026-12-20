import { CodeBlock } from "../../../../components/CodeBlock";
import { cx } from "../../../../utils/cx";
import type { StandardRule } from "../../data";
import styles from "./RuleCard.module.css";

/** One rule: title, why it matters, and optional Do / Don't examples side by side. */
export function RuleCard({ rule, number }: { rule: StandardRule; number: number }) {
  const hasBoth = Boolean(rule.good && rule.bad);

  return (
    <article className={styles.rule}>
      <h4 className={styles.title}>
        <span className={styles.number}>{number}</span>
        {rule.title}
      </h4>
      <p className={styles.why}>{rule.why}</p>

      {(rule.good || rule.bad) && (
        <div className={cx(styles.examples, hasBoth && styles.twoColumns)}>
          {rule.good && (
            <div className={cx(styles.example, styles.good)}>
              <span className={styles.label}>✅ Do</span>
              <CodeBlock code={rule.good.code} language={rule.good.language} file={rule.good.language} />
            </div>
          )}
          {rule.bad && (
            <div className={cx(styles.example, styles.bad)}>
              <span className={styles.label}>❌ Don&apos;t</span>
              <CodeBlock code={rule.bad.code} language={rule.bad.language} file={rule.bad.language} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

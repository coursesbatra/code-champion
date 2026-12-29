import type { DatabaseInstall } from "../../types/lesson";
import { CodeBlock } from "../CodeBlock";
import { DataTable } from "../ui/DataTable";
import styles from "./DatabaseInstallGuide.module.css";

/** Different ways to install the lesson's database: one collapsible card per way, all closed at first. */
export function DatabaseInstallGuide({ guide }: { guide: DatabaseInstall }) {
  return (
    <>
      <h3>{guide.title}</h3>
      <p>{guide.intro}</p>

      {guide.options.map((option) => (
        <details key={option.name} className={styles.option}>
          <summary className={styles.summary}>
            <span className={styles.name}>{option.name}</span>
            <span className={styles.bestFor}>{option.bestFor}</span>
          </summary>
          <ol className={styles.steps}>
            {option.steps.map((step) => (
              <li key={step.text}>
                {step.title && <strong className={styles.stepTitle}>{step.title}</strong>}
                {step.text}
                {step.link && (
                  <>
                    {" "}
                    <a href={step.link.url} target="_blank" rel="noreferrer">
                      {step.link.label}
                    </a>
                  </>
                )}
                {step.command && <CodeBlock code={step.command} language={step.language ?? "terminal"} />}
                {step.choices?.map((choice) => (
                  <div key={choice.label} className={styles.choice}>
                    <p className={styles.choiceLabel}>{choice.label}</p>
                    <p className={styles.choiceText}>{choice.text}</p>
                    <CodeBlock code={choice.command} language={choice.language ?? "terminal"} />
                  </div>
                ))}
              </li>
            ))}
          </ol>
        </details>
      ))}

      <h4>If something goes wrong</h4>
      <DataTable headers={["Problem", "Fix"]} rows={guide.troubleshooting.map((item) => [item.problem, item.fix])} />
    </>
  );
}

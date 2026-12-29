import type { InstallStep } from "../../types/lesson";
import { CodeBlock } from "../CodeBlock";
import styles from "./InstallSteps.module.css";

/** Numbered install steps: heading, text, clicks to make, link and command. Used by lessons and the /setup guides. */
export function InstallSteps({ steps }: { steps: InstallStep[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step) => (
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
          {step.actions && (
            <ul className={styles.actions}>
              {step.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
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
  );
}

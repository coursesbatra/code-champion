import type { Lesson } from "../../../types/lesson";
import { CodeBlock } from "../../CodeBlock";
import { Note } from "../../ui/Note";
import { StepNumber } from "../../ui/StepNumber";
import styles from "./WalkthroughSection.module.css";

export function WalkthroughSection({ lesson }: { lesson: Lesson }) {
  return (
    <ol className={styles.timeline}>
      {lesson.walkthrough.map((step, index) => (
        <li key={step.title} className={styles.step}>
          <div className={styles.head}>
            <StepNumber value={index + 1} />
            <h3>{step.title}</h3>
          </div>
          <p>{step.description}</p>
          {step.command && <CodeBlock code={step.command} language="terminal" />}
          {step.files?.map((file) => (
            <CodeBlock key={file.file} code={file.code} file={file.file} language={file.language} />
          ))}
          {step.tip && <Note icon="💡">{step.tip}</Note>}
        </li>
      ))}
    </ol>
  );
}

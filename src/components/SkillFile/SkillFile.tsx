import type { SkillInfo } from "../../types/lesson";
import { CodeBlock } from "../CodeBlock";
import styles from "./SkillFile.module.css";

const FILE_NAME = "SKILL.md";

/** The project's single Claude Code skill: how to install it, and the file itself (copy from the code block). */
export function SkillFile({ skill }: { skill: SkillInfo }) {
  return (
    <div className={styles.skill}>
      <span className={styles.label}>Claude Code skill</span>
      <h4 className={styles.name}>/{skill.name}</h4>
      <p className={styles.description}>{skill.description}</p>

      <ol className={styles.steps}>
        <li>
          Copy the file below into <code>{skill.installPath}{FILE_NAME}</code> inside your project folder.
        </li>
        <li>
          Open that folder in Claude Code and type <code>/{skill.name}</code>.
        </li>
        <li>Claude builds the project step by step and checks that it works.</li>
      </ol>

      <CodeBlock code={skill.content} file={`${skill.installPath}${FILE_NAME}`} language="markdown" />
    </div>
  );
}

import { AI_TOOLS } from "../../data/aiTools";
import { useAiTool } from "../../hooks/useAiTool";
import type { SkillInfo } from "../../types/lesson";
import { CodeBlock } from "../CodeBlock";
import { Button } from "../ui/Button";
import styles from "./SkillFile.module.css";

/** The project's single skill: pick Claude Code or Copilot, how to install it, and the file itself (copy from the code block). */
export function SkillFile({ skill }: { skill: SkillInfo }) {
  const { tool, setTool } = useAiTool();
  const filePath = `${tool.configFolder}/skills/${skill.name}/SKILL.md`;

  return (
    <div className={styles.skill}>
      <div className={styles.tools} role="group" aria-label="AI coding tool">
        {AI_TOOLS.map((item) => (
          <Button
            key={item.id}
            aria-pressed={item.id === tool.id}
            variant={item.id === tool.id ? "primary" : "secondary"}
            onClick={() => setTool(item)}
          >
            Build with {item.name}
          </Button>
        ))}
      </div>

      <span className={styles.label}>{tool.name} skill</span>
      <h4 className={styles.name}>/{skill.name}</h4>
      <p className={styles.description}>{skill.description}</p>

      <ol className={styles.steps}>
        <li>
          Copy the file below into <code>{filePath}</code> inside your project folder.
        </li>
        <li>
          {tool.openStep} and type <code>/{skill.name}</code>.
        </li>
        <li>{tool.shortName} builds the project step by step and checks that it works.</li>
      </ol>

      <CodeBlock code={skill.content} file={filePath} language="markdown" />
    </div>
  );
}

import { useState } from "react";
import { AI_TOOLS } from "../../data/aiTools";
import { useAiTool } from "../../hooks/useAiTool";
import type { SkillInfo } from "../../types/lesson";
import { CodeBlock } from "../CodeBlock";
import { Button } from "../ui/Button";
import styles from "./SkillFile.module.css";

interface SkillFileProps {
    skills: SkillInfo[];
    /** Text before the tool's name on the buttons. */
    toolLabel?: string;
    /** What the tool does after the command is typed (shown after "Claude" / "Copilot"). */
    result?: string;
    /** Show the whole file instead of a scrolling box. */
    fullHeight?: boolean;
}

/**
 * A skill: pick Claude Code or Copilot, how to install it, and the file itself (copy from the code block).
 * With several versions of the skill (e.g. Docker / pgAdmin), the learner also picks one of them.
 */
export function SkillFile({ skills, toolLabel = "Build with", result = "builds the project step by step and checks that it works", fullHeight }: SkillFileProps) {
    const { tool, setTool } = useAiTool();
    const [selected, setSelected] = useState(0);
    const skill = skills[selected];
    const filePath = `${tool.configFolder}/skills/${skill.name}/SKILL.md`;

    return (
        <div className={styles.skill}>
            <div className={styles.tools} role="group" aria-label="AI coding tool">
                {AI_TOOLS.map((item) => (
                    <Button key={item.id} aria-pressed={item.id === tool.id} variant={item.id === tool.id ? "primary" : "secondary"} onClick={() => setTool(item)}>
                        {toolLabel} {item.name}
                    </Button>
                ))}
            </div>

            {skills.length > 1 && (
                <div className={styles.tools} role="group" aria-label="Skill version">
                    {skills.map((item, index) => (
                        <Button key={item.name} size="sm" aria-pressed={index === selected} variant={index === selected ? "primary" : "secondary"} onClick={() => setSelected(index)}>
                            {item.label ?? item.name}
                        </Button>
                    ))}
                </div>
            )}

            <span className={styles.label}>{tool.name} skill</span>
            <h4 className={styles.name}>/{skill.name}</h4>
            {skill.description && <p className={styles.description}>{skill.description}</p>}

            <ol className={styles.steps}>
                <li>
                    Copy the file below into <code>{filePath}</code> inside your project folder.
                </li>
                <li>
                    {tool.openStep} and type <code>/{skill.name}</code>.
                </li>
                <li>{tool.shortName} {result}.</li>
            </ol>

            <CodeBlock code={skill.content} file={filePath} language="markdown" fullHeight={fullHeight} />
        </div>
    );
}

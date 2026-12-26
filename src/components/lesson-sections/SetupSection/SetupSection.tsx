import type { Lesson } from "../../../types/lesson";
import { CodeBlock } from "../../CodeBlock";
import { DatabaseInstallGuide } from "../../DatabaseInstallGuide";
import { Badge } from "../../ui/Badge";
import { DataTable } from "../../ui/DataTable";
import { Note } from "../../ui/Note";
import { StepNumber } from "../../ui/StepNumber";
import styles from "./SetupSection.module.css";

export function SetupSection({ lesson }: { lesson: Lesson }) {
  const { tools, dependencies, commands, databaseNote, databaseInstall, note } = lesson.setup;

  return (
    <>
      <h3>Tools</h3>
      <DataTable
        headers={["Tool", "Version", "Why"]}
        rows={tools.map((tool) => [
          tool.link ? (
            <a href={tool.link} target="_blank" rel="noreferrer">
              {tool.name}
            </a>
          ) : (
            tool.name
          ),
          tool.version,
          tool.why,
        ])}
      />

      <h3>Dependencies</h3>
      <DataTable
        headers={["Package", "Type", "Why we need it"]}
        rows={dependencies.map((dep) => [
          <code>{dep.name}</code>,
          <Badge variant={dep.kind === "dependency" ? "primary" : "muted"}>{dep.kind}</Badge>,
          dep.why,
        ])}
      />

      {databaseInstall && <DatabaseInstallGuide guide={databaseInstall} />}

      <h3>Commands</h3>
      {databaseNote && (
        <Note variant="warning" icon="🗄️">
          {databaseNote}
        </Note>
      )}
      {commands.map((cmd, index) => (
        <div key={cmd.command}>
          <p className={styles.commandLabel}>
            <StepNumber value={index + 1} /> {cmd.label}
          </p>
          <CodeBlock code={cmd.command} language="terminal" />
        </div>
      ))}

      {note && <Note icon="✅">{note}</Note>}
    </>
  );
}

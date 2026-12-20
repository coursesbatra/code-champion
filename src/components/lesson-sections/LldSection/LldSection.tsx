import type { Lesson } from "../../../types/lesson";
import { UmlClassDiagram } from "../../UmlClassDiagram";
import { UmlSequenceDiagram } from "../../UmlSequenceDiagram";
import { DataTable } from "../../ui/DataTable";
import { Lead } from "../../ui/Lead";
import styles from "./LldSection.module.css";

/** Low-level design: UML class diagram, UML sequence diagrams and the design decisions behind them. */
export function LldSection({ lesson }: { lesson: Lesson }) {
  if (!lesson.lld) return null;
  const { intro, classDiagram, sequences, decisions } = lesson.lld;

  return (
    <>
      <Lead>{intro}</Lead>

      <h3>Class diagram</h3>
      <p className={styles.hint}>
        Every box is a class, module, component or hook in the code. The top part holds its data, the bottom part its
        functions. Arrows show who depends on whom. Drag to move around, hold Ctrl and scroll (or pinch) to zoom,
        and use ⛶ for fullscreen.
      </p>
      <UmlClassDiagram classes={classDiagram.classes} relations={classDiagram.relations} />

      <h3>Sequence diagrams</h3>
      <p className={styles.hint}>
        One user action, traced through the real functions in the order they run. Pick a scenario to see it.
      </p>
      <UmlSequenceDiagram sequences={sequences} />

      <h3>Design decisions</h3>
      <DataTable
        headers={["Principle", "How this project applies it"]}
        rows={decisions.map((decision) => [<b>{decision.principle}</b>, decision.how])}
      />
    </>
  );
}

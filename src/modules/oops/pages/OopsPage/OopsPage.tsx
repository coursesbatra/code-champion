import { Breadcrumb } from "../../../../components/Breadcrumb";
import { DataTable } from "../../../../components/ui/DataTable";
import { ConceptCard } from "../../components/ConceptCard";
import { concepts } from "../../data";
import styles from "./OopsPage.module.css";

const COMPARE = [
  ["Class & Object", "What is it made from?", "blueprint → instance"],
  ["Encapsulation", "Who can change the data?", "private fields + safe methods"],
  ["Abstraction", "What does the user need to know?", "interface, hide the how"],
  ["Inheritance", "Is it a kind of something?", "is-a, extends"],
  ["Polymorphism", "Can one call do different things?", "override, one interface"],
  ["Composition", "What is it built from?", "has-a, swap parts"],
];

/** Route "/oops": every OOP concept, in learning order. */
export function OopsPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "OOP concepts" }]} />

      <header className={styles.header}>
        <h1>Object-Oriented Programming</h1>
        <p>
          The ideas behind every class you write, in React, Angular, Java, Python or C#. Each concept has a
          real-world analogy, an interactive picture you can play with, and the same code in four languages.
        </p>
      </header>

      <div className={styles.pillars} aria-label="The four pillars">
        <span>The 4 pillars:</span>
        {concepts.slice(1, 5).map((concept) => (
          <span key={concept.id} className={styles.pillar}>
            {concept.icon} {concept.name}
          </span>
        ))}
      </div>

      <div className={styles.grid}>
        {concepts.map((concept, index) => (
          <ConceptCard key={concept.id} concept={concept} number={index + 1} />
        ))}
      </div>

      <section className={styles.compare}>
        <h2>Quick compare</h2>
        <p>Not sure which concept fits? Ask the question in the middle column.</p>
        <DataTable headers={["Concept", "The question it answers", "Key words"]} rows={COMPARE} />
      </section>
    </>
  );
}

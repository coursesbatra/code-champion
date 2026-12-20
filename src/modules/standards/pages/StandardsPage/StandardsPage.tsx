import { Breadcrumb } from "../../../../components/Breadcrumb";
import { StandardCard } from "../../components/StandardCard";
import { standards } from "../../data";
import styles from "./StandardsPage.module.css";

const GROUPS = [
  { kind: "language", title: "Languages & frameworks", description: "Style and structure rules for each stack." },
  { kind: "platform", title: "Platforms & practices", description: "Rules you use in every project, whatever the language." },
] as const;

/** Route "/standards": all coding standards, grouped by languages and platforms. */
export function StandardsPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Coding standards" }]} />

      <header className={styles.header}>
        <h1>Coding standards</h1>
        <p>
          The rules professional teams follow, with a short reason and a Do / Don&apos;t example for each one.
          Use them while you build the projects, and in code reviews.
        </p>
      </header>

      {GROUPS.map((group) => (
        <section key={group.kind} className={styles.group}>
          <h2 className={styles.groupTitle}>{group.title}</h2>
          <p className={styles.groupDescription}>{group.description}</p>
          <div className={styles.grid}>
            {standards
              .filter((standard) => standard.kind === group.kind)
              .map((standard) => (
                <StandardCard key={standard.id} standard={standard} />
              ))}
          </div>
        </section>
      ))}
    </>
  );
}

import { Breadcrumb } from "../../../../components/Breadcrumb";
import { SkillCard } from "../../components/SkillCard";
import { skillCategories, skillFiles } from "../../data";
import styles from "./SkillFilesPage.module.css";

/** Route "/skill-files": all ready-made skills, grouped by category. Public: each card opens a members-only page. */
export function SkillFilesPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "SKILL files" }]} />

      <header className={styles.header}>
        <h1>SKILL files</h1>
        <p>
          A SKILL file teaches your AI coding tool how to do one job well. Pick one, copy it into your project and run it
          with Claude Code or GitHub Copilot.
        </p>
      </header>

      {skillCategories.map((category) => (
        <section key={category.id} className={styles.group}>
          <h2 className={styles.groupTitle}>{category.title}</h2>
          <p className={styles.groupDescription}>{category.description}</p>
          <div className={styles.grid}>
            {skillFiles
              .filter((skill) => skill.category === category.id)
              .map((skill) => (
                <SkillCard key={skill.id} skill={skill} color={category.color} />
              ))}
          </div>
        </section>
      ))}
    </>
  );
}

import { useParams } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { SkillFile } from "../../../../components/SkillFile";
import { Card } from "../../../../components/ui/Card";
import { NotFoundPage } from "../../../../pages/NotFoundPage";
import { findSkillFile } from "../../data";
import { skillContents } from "../../data/contents";
import styles from "./SkillFileDetailPage.module.css";

/** Route "/skill-files/:skillId": how to install one skill, and the file to copy. */
export function SkillFileDetailPage() {
  const { skillId } = useParams();
  const skill = findSkillFile(skillId);
  if (!skill) return <NotFoundPage />;

  return (
    <>
      <Breadcrumb
        items={[{ label: "Languages", to: "/" }, { label: "SKILL files", to: "/skill-files" }, { label: skill.title }]}
      />

      <Card padding="lg">
        <header className={styles.header}>
          <span className={styles.icon} aria-hidden>
            {skill.icon}
          </span>
          <div>
            <h1>{skill.title}</h1>
            <p>{skill.description}</p>
          </div>
        </header>

        <SkillFile
          skills={[{ name: skill.id, content: skillContents[skill.id] }]}
          toolLabel="Use with"
          result={skill.result}
          fullHeight
        />
      </Card>
    </>
  );
}

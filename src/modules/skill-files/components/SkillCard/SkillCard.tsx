import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { SkillFileEntry } from "../../data";
import styles from "./SkillCard.module.css";

export function SkillCard({ skill, color }: { skill: SkillFileEntry; color: string }) {
  return (
    <Link to={`/skill-files/${skill.id}`} className={styles.card} style={{ "--accent": color } as CSSProperties}>
      <span className={styles.icon} aria-hidden>
        {skill.icon}
      </span>
      <div className={styles.text}>
        <h3>{skill.title}</h3>
        <p>{skill.description}</p>
        <code className={styles.command}>/{skill.id}</code>
      </div>
    </Link>
  );
}

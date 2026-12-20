import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { CodingStandard } from "../../data";
import { StandardLogo } from "../StandardLogo";
import styles from "./StandardCard.module.css";

export function StandardCard({ standard }: { standard: CodingStandard }) {
  const ruleCount = standard.sections.reduce((total, section) => total + section.rules.length, 0);

  return (
    <Link
      to={`/standards/${standard.id}`}
      className={styles.card}
      style={{ "--accent": standard.color } as CSSProperties}
    >
      <StandardLogo logo={standard.logo} name={standard.name} />
      <div>
        <h3>{standard.name}</h3>
        <p>{standard.tagline}</p>
        <span className={styles.meta}>
          {ruleCount} rules · {standard.sections.length} topics
        </span>
      </div>
    </Link>
  );
}

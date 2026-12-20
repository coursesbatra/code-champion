import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { OopConcept } from "../../data";
import styles from "./ConceptCard.module.css";

export function ConceptCard({ concept, number }: { concept: OopConcept; number: number }) {
  return (
    <Link
      to={`/oops/${concept.id}`}
      className={styles.card}
      style={{ "--accent": concept.color } as CSSProperties}
    >
      <span className={styles.icon} aria-hidden>
        {concept.icon}
      </span>
      <div>
        <span className={styles.number}>Concept {number}</span>
        <h3>{concept.name}</h3>
        <p>{concept.tagline}</p>
        <span className={styles.cta}>See it in action →</span>
      </div>
    </Link>
  );
}

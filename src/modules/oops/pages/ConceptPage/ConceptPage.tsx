import type { CSSProperties } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Card } from "../../../../components/ui/Card";
import { Note } from "../../../../components/ui/Note";
import { NotFoundPage } from "../../../../pages/NotFoundPage";
import { cx } from "../../../../utils/cx";
import { CodeTabs } from "../../components/CodeTabs";
import { ConceptVisual } from "../../components/ConceptVisual";
import { concepts, findConcept } from "../../data";
import styles from "./ConceptPage.module.css";

/** Route "/oops/:conceptId": one concept, explained, visualized and coded. */
export function ConceptPage() {
  const { conceptId } = useParams();
  const concept = findConcept(conceptId);
  if (!concept) return <NotFoundPage />;

  const index = concepts.indexOf(concept);
  const previous = concepts[index - 1];
  const next = concepts[index + 1];

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Languages", to: "/" },
          { label: "OOP concepts", to: "/oops" },
          { label: concept.name },
        ]}
      />

      <nav className={styles.stepper} aria-label="OOP concepts">
        {concepts.map((item, itemIndex) => (
          <NavLink
            key={item.id}
            to={`/oops/${item.id}`}
            className={({ isActive }) => cx(styles.step, isActive && styles.stepActive)}
            style={{ "--accent": item.color } as CSSProperties}
          >
            <span className={styles.stepNumber}>{itemIndex + 1}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <Card padding="lg" className={styles.page} style={{ "--accent": concept.color } as CSSProperties}>
        <header className={styles.header}>
          <span className={styles.icon} aria-hidden>
            {concept.icon}
          </span>
          <div>
            <span className={styles.kicker}>
              Concept {index + 1} of {concepts.length}
            </span>
            <h1>{concept.name}</h1>
            <p>{concept.tagline}</p>
          </div>
        </header>

        <section className={styles.section}>
          <h2>What is it?</h2>
          <p className={styles.definition}>{concept.definition}</p>
          <div className={styles.analogy}>
            <span aria-hidden>💡</span>
            <div>
              <strong>Real-world analogy: {concept.analogy.title}</strong>
              <p>{concept.analogy.text}</p>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2>See it in action</h2>
          <ConceptVisual concept={concept} />
        </section>

        <section className={styles.section}>
          <h2>Key ideas</h2>
          <ol className={styles.points}>
            {concept.points.map((point, pointIndex) => (
              <li key={point}>
                <span className={styles.pointNumber}>{pointIndex + 1}</span>
                {point}
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section}>
          <h2>In code</h2>
          <CodeTabs key={concept.id} code={concept.code} />
        </section>

        <section className={styles.section}>
          <h2>Common mistakes</h2>
          <ul className={styles.mistakes}>
            {concept.mistakes.map((mistake) => (
              <li key={mistake}>
                <span aria-hidden>⚠️</span>
                {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <Note icon="🎯">
            <strong>Remember:</strong> {concept.takeaway}
          </Note>
        </section>

        <footer className={styles.pager}>
          {previous ? (
            <Link to={`/oops/${previous.id}`} className={styles.pagerLink}>
              <span>← Previous</span>
              {previous.icon} {previous.name}
            </Link>
          ) : (
            <Link to="/oops" className={styles.pagerLink}>
              <span>← Back</span>
              All concepts
            </Link>
          )}
          {next ? (
            <Link to={`/oops/${next.id}`} className={cx(styles.pagerLink, styles.pagerNext)}>
              <span>Next →</span>
              {next.icon} {next.name}
            </Link>
          ) : (
            <Link to="/oops" className={cx(styles.pagerLink, styles.pagerNext)}>
              <span>Done! 🎉</span>
              All concepts
            </Link>
          )}
        </footer>
      </Card>
    </>
  );
}

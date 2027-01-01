import type { Lesson } from "../../../types/lesson";
import { StatusCodeSummary } from "../../../modules/status-codes";
import { Checklist } from "../../ui/Checklist";
import { Note } from "../../ui/Note";
import styles from "./WhatIsSection.module.css";

export function WhatIsSection({ lesson }: { lesson: Lesson }) {
  const { summary, image, overview, terms, problemStatement, goals, statusCodes } = lesson.whatIs;

  return (
    <>
      <div className={styles.intro}>
        <p className={styles.summary}>{summary}</p>
        {image && (
          <figure className={styles.figure}>
            <img src={image.src} alt={image.alt} />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        )}
      </div>

      {overview && (
        <figure className={styles.overview}>
          <a href={overview.src} target="_blank" rel="noreferrer" title="Open full size">
            <img src={overview.src} alt={overview.alt} />
          </a>
          {overview.caption && <figcaption>{overview.caption}</figcaption>}
        </figure>
      )}

      <h3>Key terms</h3>
      <div className={styles.terms}>
        {terms.map((item) => (
          <div key={item.term} className={styles.term}>
            <strong>{item.term}</strong>
            <span>{item.meaning}</span>
          </div>
        ))}
      </div>

      <h3>Problem statement</h3>
      <Note variant="warning" icon="🎯">
        {problemStatement}
      </Note>

      <h3>What you will learn</h3>
      <Checklist items={goals} />

      {statusCodes && (
        <>
          <h3>HTTP status codes this API returns</h3>
          <StatusCodeSummary codes={statusCodes} />
        </>
      )}
    </>
  );
}

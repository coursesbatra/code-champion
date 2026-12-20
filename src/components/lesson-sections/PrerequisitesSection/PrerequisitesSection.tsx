import type { Lesson } from "../../../types/lesson";
import { Lead } from "../../ui/Lead";
import styles from "./PrerequisitesSection.module.css";

export function PrerequisitesSection({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <Lead>Make sure you have these before you start. Don't worry if you're still new to some of them.</Lead>
      <div className={styles.list}>
        {lesson.prerequisites.map((item) => (
          <div key={item.name} className={styles.item}>
            <div>
              <strong>{item.name}</strong>
              <p>{item.why}</p>
              {item.link && (
                <a href={item.link} target="_blank" rel="noreferrer">
                  {item.link}
                </a>
              )}
            </div>
            {item.check && (
              <div className={styles.check}>
                <small>Check it:</small>
                <code>{item.check}</code>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

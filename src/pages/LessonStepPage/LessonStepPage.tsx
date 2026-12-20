import { useOutletContext, useParams } from "react-router-dom";
import { LessonSection } from "../../components/lesson-sections/LessonSection";
import { Badge } from "../../components/ui/Badge";
import { ButtonLink } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import type { LessonContext } from "../../layouts/LessonLayout";
import { getLessonSections } from "../../types/lesson";
import { NotFoundPage } from "../NotFoundPage";
import styles from "./LessonStepPage.module.css";

/** Route "/learn/:languageId/:projectId/:stepId": one section of the lesson. */
export function LessonStepPage() {
  const { stepId } = useParams();
  const { language, lesson, basePath } = useOutletContext<LessonContext>();

  const sections = getLessonSections(lesson);
  const current = sections.findIndex((section) => section.id === stepId);
  if (current === -1) return <NotFoundPage />;

  const section = sections[current];
  const previous = sections[current - 1];
  const next = sections[current + 1];

  return (
    <Card key={section.id} padding="lg" className={styles.page}>
      <header>
        <Badge>
          Step {current + 1} of {sections.length}
        </Badge>
        <h1 className={styles.title}>
          {section.icon} {section.label}
        </h1>
        <p className={styles.subtitle}>
          {lesson.title}: {lesson.subtitle}
        </p>
      </header>

      <LessonSection id={section.id} lesson={lesson} />

      <footer className={styles.footer}>
        {previous ? (
          <ButtonLink to={`${basePath}/${previous.id}`} variant="secondary">
            ← {previous.label}
          </ButtonLink>
        ) : (
          <span />
        )}
        {next ? (
          <ButtonLink to={`${basePath}/${next.id}`}>{next.label} →</ButtonLink>
        ) : (
          <ButtonLink to={`/${language.id}`}>🎉 Finish lesson</ButtonLink>
        )}
      </footer>
    </Card>
  );
}

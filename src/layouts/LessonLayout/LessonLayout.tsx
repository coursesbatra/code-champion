import type { ReactNode } from "react";
import { Outlet, useMatch, useParams } from "react-router-dom";
import { Breadcrumb } from "../../components/Breadcrumb";
import { LessonStepTabs } from "../../components/LessonStepTabs";
import { Card } from "../../components/ui/Card";
import { hasLesson } from "../../content";
import { findLanguage, type Language } from "../../data/languages";
import { findProject, type Project } from "../../data/projects";
import { useLesson } from "../../hooks/useLesson";
import { isSessionError, MembersLock, useAuth, Watermark } from "../../modules/auth";
import { NotFoundPage } from "../../pages/NotFoundPage";
import { getLessonSections, LESSON_SECTIONS, type Lesson } from "../../types/lesson";
import styles from "./LessonLayout.module.css";

/** Shared with every step page through useOutletContext(). */
export interface LessonContext {
  language: Language;
  project: Project;
  lesson: Lesson;
  basePath: string;
}

/**
 * Breadcrumb + sticky step tabs. The current step renders in <Outlet />.
 * Lessons are for members: visitors see a blurred placeholder, members get the (decrypted) lesson.
 */
export function LessonLayout() {
  const { languageId = "", projectId = "" } = useParams();
  const stepMatch = useMatch("/learn/:languageId/:projectId/:stepId");
  const { status, user, getLessonKey } = useAuth();

  const language = findLanguage(languageId);
  const project = findProject(languageId, projectId);
  const exists = Boolean(language && project && hasLesson(languageId, projectId));
  const lessonState = useLesson(languageId, projectId, getLessonKey, exists && status === "signedIn");
  if (!language || !project || !exists) return <NotFoundPage />;

  const lesson = lessonState.status === "ready" ? lessonState.lesson : null;
  const basePath = `/learn/${language.id}/${project.id}`;
  const sections = lesson ? getLessonSections(lesson) : [...LESSON_SECTIONS];
  const currentIndex = Math.max(
    0,
    sections.findIndex((section) => section.id === stepMatch?.params.stepId),
  );

  const locked =
    status === "signedOut" || (lessonState.status === "error" && isSessionError(lessonState.error));

  let content: ReactNode;
  if (status === "checking") {
    content = <Card padding="lg">Checking your membership…</Card>;
  } else if (status === "signedOut") {
    content = (
      <MembersLock
        heading="This lesson is for members"
        message={`Log in with your plan to open "${project.title}": every step, the full code, diagrams and the set-up guide.`}
      />
    );
  } else if (lessonState.status === "error") {
    const error = lessonState.error;
    content = isSessionError(error) ? (
      <MembersLock heading="This lesson is for members" message={error.message} />
    ) : (
      <Card padding="lg">{error instanceof Error ? error.message : "This lesson could not be loaded."}</Card>
    );
  } else if (!lesson) {
    content = <Card padding="lg">Unlocking the lesson…</Card>;
  } else {
    const context: LessonContext = { language, project, lesson, basePath };
    content = (
      <div className={styles.protected}>
        <Outlet context={context} />
        {user && <Watermark text="College to Corporate" />}
      </div>
    );
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Languages", to: "/" },
          { label: project.catalog?.label ?? language.name, to: project.catalog?.path ?? `/${language.id}` },
          { label: project.title },
        ]}
      />
      <LessonStepTabs
        sections={sections}
        basePath={basePath}
        currentIndex={currentIndex}
        color={language.color}
        locked={locked}
      />
      <div className={styles.content}>{content}</div>
    </>
  );
}

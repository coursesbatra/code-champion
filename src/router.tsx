import { createBrowserRouter, Navigate } from "react-router-dom";
import { LessonLayout } from "./layouts/LessonLayout";
import { RootLayout } from "./layouts/RootLayout";
import { authRoutes, MembersOnly } from "./modules/auth";
import { feedbackRoutes } from "./modules/feedback";
import { projectIdeasRoutes } from "./modules/project-ideas";
import { oopsRoutes } from "./modules/oops";
import { setupRoutes } from "./modules/setup";
import { skillFilesPublicRoutes, skillFilesRoutes } from "./modules/skill-files";
import { standardsRoutes } from "./modules/standards";
import { statusCodeRoutes } from "./modules/status-codes";
import { GenAiProjects } from "./pages/GenAiProjects";
import { LegacyRedirect } from "./pages/LegacyRedirect";
import { LessonStepPage } from "./pages/LessonStepPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { SelectLanguageHint, StackList } from "./pages/StackList";
import { SelectStackHint, StackProjects } from "./pages/StackProjects";

/**
 * All routes of the site:
 *
 * /                                           → 1. languages (no language selected yet)
 * /:languageId                                → 1. languages + 2. that language's stacks (same page)
 * /:languageId/:stackId                       → 1 + 2 + 3. the stack's projects (same page)
 * /genai, /genai/:tabId                       → 1. languages + 2. GenAI projects in tabs (All, Node.js, Python)
 * /learn/:languageId/:projectId               → redirects to the first step
 * /learn/:languageId/:projectId/:stepId       → one lesson step (what, prerequisites, flow, ...); members only
 * /login, /signup, /change-password, /admin  → log in, sign up, change password, manage users (modules/auth)
 * /feedback, /admin/feedback                 → send feedback or a testimonial, read them (modules/feedback)
 * /testimonials                               → testimonials chosen by an admin (modules/feedback); public
 * /project-ideas, /admin/project-ideas        → more project ideas (public), manage them (modules/project-ideas)
 * /status-code                                → HTTP status codes       (modules/status-codes); members only
 * /standards, /standards/:standardId          → coding standards        (modules/standards); members only
 * /oops, /oops/:conceptId                     → OOP concepts            (modules/oops); members only
 * /setup, /setup/:guideId                     → database set-up guides  (modules/setup); members only
 * /skill-files, /skill-files/:skillId         → ready-made SKILL files  (modules/skill-files): public list, each file members only
 * /projects/*                                 → old links, redirected to the same path without /projects
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        element: <ProjectsPage />,
        children: [
          { index: true, element: <SelectLanguageHint /> },
          { path: "genai/:tabId?", element: <GenAiProjects /> },
          {
            path: ":languageId",
            element: <StackList />,
            children: [
              { index: true, element: <SelectStackHint /> },
              { path: ":stackId", element: <StackProjects /> },
            ],
          },
        ],
      },
      ...authRoutes,
      ...feedbackRoutes,
      ...projectIdeasRoutes,
      ...skillFilesPublicRoutes,
      {
        // Members only: visitors see the lock screen (modules/auth → MembersOnly).
        element: <MembersOnly />,
        children: [...statusCodeRoutes, ...standardsRoutes, ...oopsRoutes, ...setupRoutes, ...skillFilesRoutes],
      },
      {
        path: "learn/:languageId/:projectId",
        element: <LessonLayout />,
        children: [
          { index: true, element: <Navigate to="what" replace /> },
          { path: ":stepId", element: <LessonStepPage /> },
        ],
      },
      { path: "projects/*", element: <LegacyRedirect /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

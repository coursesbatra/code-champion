import type { RouteObject } from "react-router-dom";
import { AdminIdeasPage } from "./pages/AdminIdeasPage";
import { ProjectIdeasPage } from "./pages/ProjectIdeasPage";

/**
 * Routes of the project ideas module:
 * /project-ideas?category=React → the ideas, filtered by category (public)
 * /admin/project-ideas          → add, edit and delete ideas (admins only; checked again by the backend)
 */
export const projectIdeasRoutes: RouteObject[] = [
  { path: "project-ideas", element: <ProjectIdeasPage /> },
  { path: "admin/project-ideas", element: <AdminIdeasPage /> },
];

import type { CatalogProject } from "./types";

/** Placeholder projects for a stack that has no lessons yet. Replace them as lessons are written. */
export function comingSoonProjects(backend: string): CatalogProject[] {
  return [
    {
      title: "CRUD Task Manager",
      description: `Create, read, update and delete tasks with a ${backend} REST API.`,
      level: "Intermediate",
      status: "coming-soon",
    },
    {
      title: "Authentication & RBAC",
      description: `Login, tokens and role-based access control with ${backend}.`,
      level: "Advanced",
      status: "coming-soon",
    },
  ];
}

import { comingSoonProjects } from "../comingSoon";
import { devicon, tech } from "../tech";
import type { LanguageDefinition } from "../types";

export const python: LanguageDefinition = {
  id: "python",
  name: "Python",
  tagline: "Fast, modern APIs with FastAPI.",
  logo: devicon("python/python-original.svg"),
  color: "#2563eb",
  stacks: [
    {
      id: "react-fastapi",
      frontend: tech.react,
      backend: tech.fastapi,
      description: "React UI with a FastAPI backend.",
      projects: [
        {
          title: "CRUD API + PostgreSQL",
          description: "A REST API with FastAPI + SQLAlchemy + PostgreSQL, connected to the React task manager.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/python/crud",
        },
        {
          title: "Authentication & RBAC",
          description: "Login, JWT access + refresh tokens and role-based access control with FastAPI dependencies.",
          level: "Advanced",
          status: "ready",
          lessonPath: "/learn/python/auth-rbac",
        },
      ],
    },
    {
      id: "angular-fastapi",
      frontend: tech.angular,
      backend: tech.fastapi,
      description: "Angular UI with a FastAPI backend.",
      projects: comingSoonProjects("FastAPI"),
    },
  ],
};

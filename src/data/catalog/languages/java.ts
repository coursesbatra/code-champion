import { comingSoonProjects } from "../comingSoon";
import { devicon, tech } from "../tech";
import type { LanguageDefinition } from "../types";

export const java: LanguageDefinition = {
  id: "java",
  name: "Java",
  tagline: "Robust, typed backends with Spring Boot.",
  logo: devicon("java/java-original.svg"),
  color: "#ea580c",
  stacks: [
    {
      id: "react-spring",
      frontend: tech.react,
      backend: tech.spring,
      description: "React UI with a Spring Boot API.",
      projects: [
        {
          title: "CRUD API + PostgreSQL",
          description: "A REST API with Spring Boot + Spring Data JPA + PostgreSQL, connected to the React task manager.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/java/crud",
        },
        {
          title: "Authentication & RBAC",
          description: "Login, JWT access + refresh tokens and role-based access control with Spring Security.",
          level: "Advanced",
          status: "ready",
          lessonPath: "/learn/java/auth-rbac",
        },
      ],
    },
    {
      id: "angular-spring",
      frontend: tech.angular,
      backend: tech.spring,
      description: "Angular UI with a Spring Boot API: a common enterprise stack.",
      projects: comingSoonProjects("Spring Boot"),
    },
  ],
};

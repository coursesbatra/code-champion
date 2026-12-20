import { comingSoonProjects } from "../comingSoon";
import { devicon, tech } from "../tech";
import type { LanguageDefinition } from "../types";

export const javascript: LanguageDefinition = {
  id: "javascript",
  name: "JavaScript",
  tagline: "Frontend and backend: React, Angular, Node.js.",
  logo: devicon("javascript/javascript-original.svg"),
  color: "#eab308",
  stacks: [
    {
      id: "react",
      frontend: tech.react,
      backend: null,
      description: "Start here: React on its own, data saved in the browser.",
      projects: [
        {
          title: "CRUD Task Manager",
          description: "Create, read, update and delete tasks in React. Data is saved in the browser.",
          level: "Beginner",
          status: "ready",
          lessonPath: "/learn/react/crud",
        },
      ],
    },
    {
      id: "angular",
      frontend: tech.angular,
      backend: null,
      description: "Angular on its own: components, services and routing, data saved in the browser.",
      projects: [
        {
          title: "CRUD Task Manager",
          description: "Create, read, update and delete tasks in Angular. Data is saved in the browser.",
          level: "Beginner",
          status: "ready",
          lessonPath: "/learn/angular/crud",
        },
      ],
    },
    {
      id: "react-node",
      frontend: tech.react,
      backend: tech.node,
      description: "Full-stack JavaScript: React UI with an Express API.",
      projects: [
        {
          title: "CRUD API + PostgreSQL",
          description: "A REST API with Express 5 + PostgreSQL, connected to the React task manager.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nodejs/crud",
        },
        {
          title: "CRUD API + MongoDB",
          description: "Store tasks as MongoDB documents with Mongoose: schemas, validation and ObjectIds.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nodejs/crud-mongodb",
        },
        {
          title: "Authentication & RBAC",
          description: "Register, login, JWT access + refresh tokens, logout, and roles for user, manager and admin.",
          level: "Advanced",
          status: "ready",
          lessonPath: "/learn/nodejs/auth-rbac",
        },
      ],
    },
    {
      id: "angular-node",
      frontend: tech.angular,
      backend: tech.node,
      description: "Angular UI with the same Express API.",
      projects: comingSoonProjects("Node.js (Express)"),
    },
  ],
};

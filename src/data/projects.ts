export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface Project {
  /** Project id, shared across languages (e.g. "crud"). */
  id: string;
  /** Which language this version of the project is for (see languages.ts). */
  languageId: string;
  title: string;
  description: string;
  level: Level;
  status: "ready" | "coming-soon";
  /** Home page place to go back to, when it is not the language itself (GenAI projects). */
  catalog?: { label: string; path: string };
}

/**
 * Every project, one entry per language version.
 * The same project id (e.g. "crud") can exist for many languages.
 * Code for each lives in demos/<projectId>/<languageId>/, the lesson in content/<projectId>/<languageId>.tsx.
 */
export const projects: Project[] = [
  {
    id: "crud",
    languageId: "react",
    title: "CRUD Task Manager",
    description: "Create, read, update and delete tasks in React. No backend yet: data is saved in the browser.",
    level: "Beginner",
    status: "ready",
  },
  {
    id: "tanstack-query",
    languageId: "react",
    title: "Recipe Finder: API Calling with TanStack Query",
    description: "Call a real public API (FreeAPI) from React: search, pages, recipe details, caching, loading and error states.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "redux-toolkit",
    languageId: "react",
    title: "Cart Store: Redux Toolkit + TanStack Query",
    description: "A shop where Redux Toolkit holds the cart and filters, and TanStack Query gets the products from FreeAPI.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "playwright-testing",
    languageId: "react",
    title: "Playwright Testing",
    description: "The CRUD Task Manager, now tested in real browsers with Playwright: add, edit, tick, delete and refresh.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "micro-frontend",
    languageId: "react",
    title: "Micro-frontend Shop",
    description: "Three separate React apps (layout, products, cart) joined with Module Federation. Set up with Webpack or Vite.",
    level: "Advanced",
    status: "ready",
  },
  {
    id: "crud",
    languageId: "angular",
    title: "CRUD Task Manager",
    description: "Create, read, update and delete tasks in Angular. No backend yet: data is saved in the browser.",
    level: "Beginner",
    status: "ready",
  },
  {
    id: "crud",
    languageId: "nextjs",
    title: "CRUD Task Manager",
    description: "Create, read, update and delete tasks in Next.js. No backend yet: data is saved in the browser.",
    level: "Beginner",
    status: "ready",
  },
  {
    id: "crud-fullstack",
    languageId: "nextjs",
    title: "CRUD Task Manager: Next.js + PostgreSQL",
    description: "One Next.js app for the pages and the API: route handlers, Server Components and PostgreSQL.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "crud",
    languageId: "nodejs",
    title: "CRUD API: React + Express",
    description: "Build a REST API with Express 5 + PostgreSQL and connect the React task manager to it.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "crud-mongodb",
    languageId: "nodejs",
    title: "CRUD API: React + Express + MongoDB",
    description: "Store tasks as MongoDB documents with Mongoose: schemas, validation and ObjectIds.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "redis-caching",
    languageId: "nodejs",
    title: "Redis Caching: React + Express + MongoDB",
    description: "Speed up a CRUD API with Redis: cache-aside reads, a TTL, clearing the cache on every write, and a fallback to MongoDB.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "fashion-store",
    languageId: "nodejs",
    title: "Fashion Store: React + Express + MongoDB",
    description: "An e-commerce clothing store for Men, Women and Kids: filters, per-size stock, bag, checkout and orders.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "marketplace",
    languageId: "nodejs",
    title: "Marketplace: React + Express + MongoDB",
    description: "An Amazon-style store for electronics, gadgets, clothing and home: priced variants, brand and rating filters, specs, reviews, cart and orders.",
    level: "Advanced",
    status: "ready",
  },
  {
    id: "auth-rbac",
    languageId: "nodejs",
    title: "Authentication & RBAC: React + Express + MongoDB",
    description: "Register, login, JWT access + refresh tokens, logout, and role-based access control for user, manager and admin.",
    level: "Advanced",
    status: "ready",
  },
  {
    id: "weather-chatbot",
    languageId: "nodejs",
    title: "LLM Hands-On 1: Weather Chatbot (terminal)",
    description: "Your first LLM app: one Node.js file that chats in the terminal and knows the live weather.",
    level: "Beginner",
    status: "ready",
    catalog: { label: "GenAI with Node.js", path: "/genai/nodejs" },
  },
  {
    id: "weather-chat",
    languageId: "nodejs",
    title: "LLM Hands-On 2: Weather Chat with React + Express",
    description: "A web chat with tool calling: the LLM decides when it needs the live weather and asks your code for it.",
    level: "Intermediate",
    status: "ready",
    catalog: { label: "GenAI with Node.js", path: "/genai/nodejs" },
  },
  {
    id: "crud",
    languageId: "java",
    title: "CRUD API: React + Spring Boot",
    description: "Build a REST API with Spring Boot + Spring Data JPA + PostgreSQL and connect the React task manager to it.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "auth-rbac",
    languageId: "java",
    title: "Authentication & RBAC: React + Spring Boot",
    description: "Register, login, JWT access + refresh tokens, logout, and role-based access control with Spring Security.",
    level: "Advanced",
    status: "ready",
  },
  {
    id: "crud",
    languageId: "python",
    title: "CRUD API: React + FastAPI",
    description: "Build a REST API with FastAPI + SQLAlchemy + PostgreSQL and connect the React task manager to it.",
    level: "Intermediate",
    status: "ready",
  },
  {
    id: "auth-rbac",
    languageId: "python",
    title: "Authentication & RBAC: React + FastAPI",
    description: "Register, login, JWT access + refresh tokens, logout, and role-based access control with FastAPI dependencies.",
    level: "Advanced",
    status: "ready",
  },
];

export function getProjectsByLanguage(languageId: string | undefined): Project[] {
  return projects.filter((project) => project.languageId === languageId);
}

export function findProject(languageId: string | undefined, projectId: string | undefined): Project | undefined {
  return projects.find((project) => project.languageId === languageId && project.id === projectId);
}

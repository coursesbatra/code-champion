import { comingSoonProjects } from "../comingSoon";
import { devicon, tech } from "../tech";
import type { LanguageDefinition } from "../types";

export const javascript: LanguageDefinition = {
  id: "javascript",
  name: "JavaScript",
  tagline: "Frontend and backend: React, Angular, Next.js, Node.js.",
  logo: devicon("javascript/javascript-original.svg"),
  color: "#eab308",
  // Stacks with the same frontend sit next to each other: this is the order of the cards.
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
        {
          title: "API Calling with TanStack Query",
          description: "A Recipe Finder on Hitesh Choudhary's FreeAPI: search, pages and details, with caching, retries and loading states.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/react/tanstack-query",
        },
        {
          title: "Redux Toolkit + TanStack Query",
          description: "A Cart Store: the cart and filters in Redux Toolkit, products from FreeAPI with TanStack Query. Learn which data goes where.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/react/redux-toolkit",
        },
        {
          title: "Playwright Testing",
          description: "The CRUD Task Manager, now tested in real browsers with Playwright: add, edit, tick, delete and refresh.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/react/playwright-testing",
        },
        {
          title: "Micro-frontend Shop",
          description: "A layout, a product list and a cart as three separate React apps, joined with Module Federation. Set up with Webpack or Vite.",
          level: "Advanced",
          status: "ready",
          lessonPath: "/learn/react/micro-frontend",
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
          title: "Redis Caching",
          description: "A task API that answers repeated reads from Redis, with MongoDB as the database: hits, misses, TTL and invalidation.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nodejs/redis-caching",
        },
        {
          title: "Fashion Store (E-commerce)",
          description: "A clothing shop for Men, Women and Kids: filters, sizes with stock, a bag, checkout and orders on MongoDB.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nodejs/fashion-store",
        },
        {
          title: "Marketplace (E-commerce)",
          description: "Electronics, gadgets, clothing and home in one store: priced variants, brand and rating filters, specs and reviews.",
          level: "Advanced",
          status: "ready",
          lessonPath: "/learn/nodejs/marketplace",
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
      id: "angular-node",
      frontend: tech.angular,
      backend: tech.node,
      description: "Angular UI with the same Express API.",
      projects: comingSoonProjects("Node.js (Express)"),
    },
    {
      id: "nextjs",
      frontend: tech.nextjs,
      backend: null,
      description: "Next.js on its own: the React framework with server rendering, data saved in the browser.",
      projects: [
        {
          title: "CRUD Task Manager",
          description: "Create, read, update and delete tasks in Next.js. Data is saved in the browser, safely for server rendering.",
          level: "Beginner",
          status: "ready",
          lessonPath: "/learn/nextjs/crud",
        },
      ],
    },
    {
      id: "nextjs-fullstack",
      frontend: tech.nextjs,
      backend: tech.nextjsApi,
      description: "Full-stack in one app: React pages and the API live in the same Next.js project.",
      projects: [
        {
          title: "CRUD Task Manager + PostgreSQL",
          description: "One Next.js app: route handlers for the API, Server Components for the page, PostgreSQL for the data.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nextjs/crud-fullstack",
        },
      ],
    },
  ],
};

import type { SkillCategory, SkillFileEntry } from "./types";

export type { SkillCategory, SkillFileEntry } from "./types";

export const skillCategories: SkillCategory[] = [
  { id: "frontend", title: "Frontend", description: "Review and understand your React code.", color: "#6366f1" },
  { id: "backend", title: "Backend", description: "Check your API and keep it safe.", color: "#e11d48" },
  { id: "testing", title: "Testing", description: "Write tests that find real bugs, and review the ones you have.", color: "#16a34a" },
  { id: "docker", title: "Docker", description: "Run your app anywhere, and save its state.", color: "#0ea5e9" },
  { id: "general", title: "Git & docs", description: "The writing that every project needs.", color: "#f59e0b" },
];

/**
 * Public: the cards on /skill-files. Never import a SKILL.md here, its text is for members (see contents.ts).
 * To add a skill: create skills/<id>/SKILL.md, add it here and in contents.ts.
 */
export const skillFiles: SkillFileEntry[] = [
  {
    id: "react-code-review",
    category: "frontend",
    icon: "⚛️",
    title: "React Code Review",
    description: "Finds bugs, hook mistakes, accessibility and performance problems in your React code.",
    result: "reviews your code and lists the findings, most important first",
  },
  {
    id: "react-code-analysis",
    category: "frontend",
    icon: "📊",
    title: "React Code Analysis",
    description: "A health report for a whole React project: structure, state, types, bundle size and what to improve first.",
    result: "analyses the project and shows you the report",
  },
  {
    id: "playwright-test-review",
    category: "testing",
    icon: "🎭",
    title: "Playwright Test Code Review",
    description: "Finds flaky waits, weak locators, tests that can never fail and missing scenarios.",
    result: "reviews your tests and explains how to fix each problem",
  },
  {
    id: "api-code-review",
    category: "backend",
    icon: "🔌",
    title: "API Code Review",
    description: "Checks a Node.js, Java or Python API: validation, status codes, permissions and database queries.",
    result: "follows each request through your code and lists the findings",
  },
  {
    id: "security-check",
    category: "backend",
    icon: "🛡️",
    title: "Security Check",
    description: "Looks for leaked secrets, injection, missing permission checks and vulnerable packages in your own project.",
    result: "checks your code and explains how to fix each problem",
  },
  {
    id: "playwright-test-generator",
    category: "testing",
    icon: "🧪",
    title: "Generate Playwright Tests",
    description: "Writes end-to-end tests with page objects, fixtures and test data, then runs them.",
    result: "agrees the scenarios with you, writes the tests and runs them",
  },
  {
    id: "unit-test-generator",
    category: "testing",
    icon: "✅",
    title: "Generate Unit Tests",
    description: "Adds unit tests for normal cases, limits and errors with Vitest, Jest, JUnit or pytest.",
    result: "writes the tests in your project's style and runs them",
  },
  {
    id: "docker-snapshots",
    category: "docker",
    icon: "📸",
    title: "Generate Docker Snapshots",
    description: "Saves your containers, database and volumes with a restore guide, so you can go back later.",
    result: "shows you what it will save, creates the snapshot and checks it",
  },
  {
    id: "dockerfile-generator",
    category: "docker",
    icon: "🐳",
    title: "Generate Dockerfile & Compose",
    description: "Puts your app in a small, safe container, with a Compose file for the API and database.",
    result: "writes the Docker files, then builds and runs them",
  },
  {
    id: "pull-request-writer",
    category: "general",
    icon: "🔀",
    title: "Write a Pull Request",
    description: "Turns your branch into a clear title and description: what, why, how to test and risks.",
    result: "reads your changes and shows you the text before anything is sent",
  },
  {
    id: "readme-generator",
    category: "general",
    icon: "📖",
    title: "Generate README",
    description: "Writes a README with set-up steps and commands that are checked against your code.",
    result: "reads your project, writes the README and checks every command",
  },
];

export function findSkillFile(id: string | undefined) {
  return skillFiles.find((skill) => skill.id === id);
}

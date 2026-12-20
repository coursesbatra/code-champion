import type { CodingStandard } from "./types";

export const nodejsStandard: CodingStandard = {
  id: "nodejs",
  name: "Node.js + Express",
  kind: "language",
  tagline: "Layered APIs, async/await everywhere, one error handler, nothing trusted.",
  logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  color: "#16a34a",
  tools: [
    { name: "ESLint", purpose: "Find bugs and unsafe patterns", link: "https://eslint.org" },
    { name: "Prettier", purpose: "Consistent formatting", link: "https://prettier.io" },
    { name: "node --watch / --env-file", purpose: "Restart on changes and load .env without extra packages", link: "https://nodejs.org/api/cli.html" },
  ],
  sections: [
    {
      title: "Structure",
      rules: [
        {
          title: "Split the API into layers: routes → controllers → services",
          why: "Routes map URLs, controllers speak HTTP, services hold logic and SQL. Each file has one reason to change.",
          good: {
            language: "text",
            code: `src/
├── routes/task.routes.js          # URL → controller
├── controllers/task.controller.js # request in, response out
├── services/task.service.js       # logic + database
├── middlewares/                   # validation, errors
└── app.js`,
          },
          bad: { language: "text", code: `index.js   ← routes, SQL and validation all in one 800-line file` },
        },
        {
          title: "Read settings from environment variables, and fail fast",
          why: "Secrets stay out of the code, and a missing setting stops the app at startup instead of failing later.",
          good: {
            language: "js",
            code: `const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("Missing DATABASE_URL");`,
          },
          bad: { language: "js", code: `const pool = new Pool({ connectionString: "postgres://admin:secret@prod-db/app" });` },
        },
        {
          title: "Use ES modules, const by default, and strict equality",
          why: "Modern syntax is clearer, and === avoids JavaScript's surprising type conversions.",
          good: { language: "js", code: `import express from "express";\nconst id = Number(req.params.id);\nif (id === 0) { ... }` },
          bad: { language: "js", code: `var express = require("express");\nif (id == "0") { ... }` },
        },
      ],
    },
    {
      title: "Async & errors",
      rules: [
        {
          title: "Use async/await, never nested callbacks",
          why: "Code reads top to bottom, and errors flow to one place.",
          good: { language: "js", code: `const { rows } = await pool.query("SELECT * FROM tasks");\nres.json(rows);` },
          bad: { language: "js", code: `pool.query("SELECT * FROM tasks", (err, result) => {\n  if (err) { ... }\n  res.json(result.rows);\n});` },
        },
        {
          title: "Handle every error in one error middleware",
          why: "All errors get the same JSON shape, and you never forget a try/catch. Express 5 forwards async errors automatically.",
          good: {
            language: "js",
            code: `app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ message: status === 500 ? "Something went wrong." : err.message });
});`,
          },
          bad: { language: "js", code: `try { ... } catch (err) { res.status(500).send(err.stack); } // repeated in every route` },
        },
        {
          title: "Never send stack traces or database errors to the client",
          why: "They reveal how your system works to attackers. Log them on the server instead.",
          good: { language: "js", code: `console.error(err);\nres.status(500).json({ message: "Something went wrong on the server." });` },
          bad: { language: "js", code: `res.status(500).json({ error: err.message, stack: err.stack });` },
        },
      ],
    },
    {
      title: "Security",
      rules: [
        {
          title: "Always use parameterized SQL queries",
          why: "Putting user input into the SQL string allows SQL injection, the most common database attack.",
          good: { language: "js", code: `await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);` },
          bad: { language: "js", code: `await pool.query("SELECT * FROM tasks WHERE id = " + req.params.id);` },
        },
        {
          title: "Validate every request body on the server",
          why: "Anyone can call your API with curl. Frontend validation is for user experience, not security.",
          good: { language: "js", code: `router.post("/", validateTask, taskController.create);` },
        },
        {
          title: "Allow only your own frontend with CORS",
          why: "An open CORS policy lets any website call your API from a user's browser.",
          good: { language: "js", code: `app.use(cors({ origin: process.env.CORS_ORIGIN }));` },
          bad: { language: "js", code: `app.use(cors()); // every website is allowed` },
        },
      ],
    },
  ],
};

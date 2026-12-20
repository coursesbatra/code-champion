import type { CodingStandard } from "./types";

export const restApiStandard: CodingStandard = {
  id: "rest-api",
  name: "REST API design",
  kind: "platform",
  tagline: "Predictable URLs, the right methods and status codes, one error format.",
  logo: "🌐",
  color: "#0891b2",
  tools: [
    { name: "OpenAPI / Swagger", purpose: "Describe and document your API", link: "https://www.openapis.org" },
    { name: "Postman / Thunder Client", purpose: "Test endpoints by hand" },
    { name: "HTTP status codes", purpose: "See the status code reference page on this site" },
  ],
  sections: [
    {
      title: "URLs & methods",
      rules: [
        {
          title: "Use plural nouns for resources, not verbs",
          why: "The HTTP method is the verb. The URL names the thing.",
          good: { language: "text", code: `GET    /api/tasks\nPOST   /api/tasks\nGET    /api/tasks/42\nDELETE /api/tasks/42` },
          bad: { language: "text", code: `GET  /api/getAllTasks\nPOST /api/createTask\nPOST /api/deleteTask?id=42` },
        },
        {
          title: "Match the HTTP method to the action",
          why: "GET must never change data; clients, caches and browsers rely on that.",
          good: { language: "text", code: `POST   = create\nGET    = read\nPUT    = replace / update\nPATCH  = update some fields\nDELETE = delete` },
          bad: { language: "text", code: `GET /api/tasks/42/delete` },
        },
        {
          title: "Nest only for real relationships, and keep it shallow",
          why: "One level of nesting shows ownership; deeper URLs become hard to use.",
          good: { language: "text", code: `GET /api/projects/7/tasks` },
          bad: { language: "text", code: `GET /api/users/3/projects/7/tasks/42/comments/9` },
        },
      ],
    },
    {
      title: "Responses",
      rules: [
        {
          title: "Return the right status code",
          why: "Clients decide what to do from the status code before reading the body.",
          good: { language: "text", code: `201 Created      after POST\n204 No Content   after DELETE\n400 Bad Request  invalid input\n404 Not Found    unknown id` },
          bad: { language: "text", code: `200 OK  { "error": "Task not found" }` },
        },
        {
          title: "Use one error format for every error",
          why: "The frontend can show any error with the same code.",
          good: { language: "json", code: `{ "message": "Title is required." }` },
          bad: { language: "json", code: `"error!"\n{ "err": true }\n{ "errors": [{ "msg": "bad" }] }` },
        },
        {
          title: "Use camelCase JSON and ISO 8601 dates",
          why: "It matches JavaScript naming, and ISO dates work in every language and time zone.",
          good: { language: "json", code: `{ "id": 1, "createdAt": "2026-12-11T09:30:00Z" }` },
          bad: { language: "json", code: `{ "ID": 1, "created_at": "11/12/26 9:30" }` },
        },
      ],
    },
    {
      title: "Growing the API",
      rules: [
        {
          title: "Paginate list endpoints",
          why: "Returning 100,000 rows at once is slow for the server, the network and the browser.",
          good: { language: "text", code: `GET /api/tasks?page=2&limit=20` },
        },
        {
          title: "Version the API when you make breaking changes",
          why: "Old apps keep working on v1 while new ones move to v2.",
          good: { language: "text", code: `/api/v1/tasks\n/api/v2/tasks` },
        },
      ],
    },
  ],
};

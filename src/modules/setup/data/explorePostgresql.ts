import type { InstallStep } from "../../../types/lesson";
import type { ExploreGuide } from "./types";

interface PostgresqlAccess {
  port: string;
  /** How to reach crud_db in pgAdmin. */
  openPgadmin: InstallStep;
  /** How to open psql, ending on the crud_db prompt. */
  openPsql: InstallStep;
}

/** How to look at the data in PostgreSQL. The port and the way to open pgAdmin and psql depend on the set-up. */
export function explorePostgresql({ port, openPgadmin, openPsql }: PostgresqlAccess): ExploreGuide {
  return {
    intro:
      "Three ways to look at your data. Pick the one you like: they all show the same database. " +
      "The examples use the crud_db database and the tasks table of the CRUD project. In another project, use its names instead.",
    options: [
      {
        name: "Option 1: pgAdmin (visual)",
        steps: [
          openPgadmin,
          {
            title: "Open the table",
            text: "Open Databases > crud_db > Schemas > public > Tables. You should see tasks. If not, right-click Tables and choose Refresh.",
          },
          { title: "See the rows", text: "Right-click tasks > View/Edit Data > All Rows. Your tasks are listed at the bottom." },
          {
            title: "Run a query",
            text: "Click crud_db, open Tools > Query Tool, paste this and press F5. It shows only the completed tasks.",
            command: "SELECT * FROM tasks WHERE completed = true;",
            language: "sql",
          },
        ],
      },
      {
        name: "Option 2: psql (terminal)",
        steps: [
          openPsql,
          {
            title: "Look around",
            text: "\\dt lists the tables, and \\d tasks shows the columns of the tasks table.",
            command: "\\dt\n\\d tasks",
            language: "text",
          },
          {
            title: "Run a query",
            text: "Type a query and press Enter. Don't forget the semicolon: without it, psql waits for more text. The table below has more queries.",
            command: "SELECT * FROM tasks;",
            language: "sql",
          },
          { title: "Leave the prompt", text: "If a long result fills the screen, press q first. Then this closes psql. PostgreSQL keeps running.", command: "\\q", language: "text" },
        ],
      },
      {
        name: "Option 3: VS Code",
        steps: [
          {
            title: "Install the extension",
            text: "In VS Code, open Extensions (Ctrl+Shift+X), search for PostgreSQL, choose the one published by Microsoft and click Install.",
            link: { label: "PostgreSQL for VS Code", url: "https://marketplace.visualstudio.com/items?itemName=ms-ossdata.vscode-pgsql" },
          },
          {
            title: "Connect",
            text: "Click the elephant icon in the left sidebar, add a connection and fill in:",
            actions: [
              "Server name: localhost.",
              `Port: ${port}. If you don't see this field, look in the advanced settings.`,
              "Authentication: password, with the username crud and your password.",
              "Database name: crud_db. Then save and connect.",
            ],
          },
          {
            title: "Browse without a query",
            text: "In the sidebar, expand your connection until you reach crud_db > Schemas > public > Tables > tasks. If a new table doesn't show up, refresh the connection.",
          },
          {
            title: "Run a query",
            text: "Right-click crud_db and choose New Query. Paste this and click the ▶ Run button at the top right of the editor. The rows open in a results panel.",
            command: "SELECT * FROM tasks ORDER BY id;",
            language: "sql",
          },
        ],
      },
    ],
    queryHeaders: ["What you want", "SQL query"],
    queries: [
      ["All tasks", "SELECT * FROM tasks;"],
      ["Completed tasks", "SELECT * FROM tasks WHERE completed = true;"],
      ['Title contains "milk"', "SELECT * FROM tasks WHERE title ILIKE '%milk%';"],
      ["One task by id", "SELECT * FROM tasks WHERE id = 1;"],
      ["Newest 5", "SELECT * FROM tasks ORDER BY created_at DESC LIMIT 5;"],
      ["Count", "SELECT COUNT(*) FROM tasks;"],
    ],
    goodToKnow: [
      "No tasks table yet? That's normal in a new database. In the CRUD project, run npm run db:init in the backend folder to create it.",
      "The table is empty? Add a task in the app first (http://localhost:5173), then run the query again.",
      "Edits made here skip your app's validation, so a blank title would be saved. Use the app to change data and these tools to look at it.",
    ],
  };
}

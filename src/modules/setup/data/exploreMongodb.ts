import type { InstallStep } from "../../../types/lesson";
import type { ExploreGuide } from "./types";

const URI = "mongodb://127.0.0.1:27017";

/** How to look at the data in MongoDB. Only the way to open mongosh depends on the set-up. */
export function exploreMongodb(openMongosh: InstallStep): ExploreGuide {
  return {
    intro:
      "Three ways to look at your data. Pick the one you like: they all show the same database. " +
      "The examples use the crud_db database and the tasks collection of the CRUD project. In another project, use its names instead.",
    options: [
      {
        name: "Option 1: Compass (visual)",
        steps: [
          {
            title: "Open Compass",
            text: "It's often installed along with MongoDB on Windows. If you don't have it, download it.",
            link: { label: "Download MongoDB Compass", url: "https://www.mongodb.com/try/download/compass" },
          },
          {
            title: "Connect",
            text: "Click Add new connection, paste this URI and click Save & Connect. Already saved it? Just click the connection.",
            command: URI,
            language: "text",
          },
          { title: "Open the collection", text: "Open crud_db, then tasks. Your tasks are listed there." },
          {
            title: "Filter the documents",
            text: "Type a query in the filter box and click Find. This one shows only the completed tasks. Click Reset to see everything again.",
            command: "{ completed: true }",
            language: "js",
          },
        ],
      },
      {
        name: "Option 2: mongosh (terminal)",
        steps: [
          openMongosh,
          {
            title: "Look around",
            text: "The prompt shows crud_db>. This command lists the collections: you should see tasks once your app has saved one.",
            command: "show collections",
            language: "text",
          },
          { title: "Run a query", text: "Type a query and press Enter. The table below has more of them.", command: "db.tasks.find()", language: "js" },
          { title: "Leave the prompt", text: "This closes mongosh. MongoDB keeps running.", command: "exit", language: "text" },
        ],
      },
      {
        name: "Option 3: VS Code",
        steps: [
          {
            title: "Install the extension",
            text: "In VS Code, open Extensions (Ctrl+Shift+X), search for MongoDB for VS Code and click Install.",
            link: { label: "MongoDB for VS Code", url: "https://marketplace.visualstudio.com/items?itemName=mongodb.mongodb-vscode" },
          },
          {
            title: "Connect",
            text: "Click the MongoDB leaf icon in the left sidebar, choose to connect with a connection string, paste this URI and press Enter.",
            command: URI,
            language: "text",
          },
          {
            title: "Browse without a query",
            text: "Everything is in the sidebar:",
            actions: [
              "Under Connections, expand 127.0.0.1:27017 > crud_db > tasks > Documents.",
              "Click a document to open it.",
              "If a new task doesn't show up, right-click tasks and choose Refresh.",
            ],
          },
          {
            title: "Run a query in a playground",
            text: "A playground is a file where you write and run queries:",
            actions: [
              "Click the green Create playground button. A file opens with sample code.",
              "Delete all the sample code. It can insert example data into your database if you run it.",
              "Paste the code below.",
              "Click the ▶ Play button at the top right of the editor. If VS Code asks you to confirm, choose Yes.",
              "The results open in a panel beside the file. [] means there are no tasks yet.",
            ],
            command: "use('crud_db')\n\ndb.tasks.find()",
            language: "js",
          },
          {
            title: "Try another query",
            text: "Replace the last line and press Play again. Keep one query at a time, because the playground only shows the result of the last one.",
            command: "db.tasks.find({ completed: true })",
            language: "js",
          },
        ],
      },
    ],
    queryHeaders: ["What you want", "MongoDB query", "SQL equivalent"],
    queries: [
      ["All tasks", "db.tasks.find()", "SELECT * FROM tasks"],
      ["Completed tasks", "db.tasks.find({ completed: true })", "WHERE completed = true"],
      ['Title contains "milk"', "db.tasks.find({ title: /milk/i })", "WHERE title ILIKE '%milk%'"],
      ["One task by id", 'db.tasks.findOne({ _id: ObjectId("PASTE_ID") })', "WHERE id = ..."],
      ["Newest 5", "db.tasks.find().sort({ createdAt: -1 }).limit(5)", "ORDER BY created_at DESC LIMIT 5"],
      ["Count", "db.tasks.countDocuments()", "SELECT COUNT(*) FROM tasks"],
    ],
    goodToKnow: [
      "No crud_db or tasks yet? That's normal before your app saves something. Add a task in the app first (http://localhost:5173), then refresh.",
      "The database shows _id and __v, but the CRUD project's API returns id and hides __v. That's expected.",
      "Edits made here skip your app's validation, so a blank title would be saved. Use the app to change data and these tools to look at it.",
    ],
  };
}

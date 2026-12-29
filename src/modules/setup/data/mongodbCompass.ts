import { exploreMongodb } from "./exploreMongodb";
import type { SetupGuide } from "./types";

const URL = "mongodb://127.0.0.1:27017/crud_db";

export const mongodbCompass: SetupGuide = {
  id: "mongodb-compass",
  name: "MongoDB Compass",
  icon: "🍃",
  bestFor: "Windows · MongoDB installed on your computer, everything created with clicks",
  intro:
    "MongoDB is the database. Compass is the app you use to see and manage it, like pgAdmin for PostgreSQL. " +
    "At the end you'll have MongoDB running on your computer, a database named crud_db and a connection URL for your backend.",
  note:
    "A local MongoDB has no username or password by default. That's fine for learning, because it only accepts connections from your own computer. " +
    "Always turn on a login for a real, online database.",
  steps: [
    {
      title: "Download MongoDB Community Server",
      text: "Already installed? Go to step 3. Otherwise open the download page, keep the current version, choose Windows as the platform and msi as the package, and click Download.",
      link: { label: "Download MongoDB Community Server", url: "https://www.mongodb.com/try/download/community" },
    },
    {
      title: "Run the installer",
      text: "Open the downloaded file and go through the screens:",
      actions: [
        "Accept the license and choose Complete.",
        "Service Configuration: keep \"Install MongoDB as a Service\" selected, with the default values. MongoDB then starts with Windows.",
        "Keep \"Install MongoDB Compass\" selected.",
        "Click Install, then Finish.",
      ],
    },
    {
      title: "Check that MongoDB is running",
      text: "Open PowerShell and run this. The Status should be Running.",
      command: "Get-Service MongoDB",
    },
    {
      title: "Open Compass and connect",
      text: "Search for MongoDB Compass in the Start menu. If it isn't there, download it separately.",
      link: { label: "Download MongoDB Compass", url: "https://www.mongodb.com/try/download/compass" },
      actions: [
        "Click Add new connection.",
        "Paste the URI below.",
        "Click Save & Connect. You should see the admin, config and local databases. Leave those three alone.",
      ],
      command: "mongodb://127.0.0.1:27017",
      language: "text",
    },
    {
      title: "Create the database",
      text: "Your backend can also do this for you: MongoDB creates the database and the collection when the first document is saved. To do it yourself:",
      actions: [
        "Next to your connection, click the + button (Create database).",
        "Database Name: type crud_db.",
        "Collection Name: type tasks. A collection is like a table, and MongoDB needs at least one.",
        "Click Create Database.",
      ],
    },
    {
      title: "Test it with a document",
      text: "Open crud_db > tasks and click Add Data > Insert document. Replace the text with this and click Insert. The document appears with an _id that MongoDB created. You can delete it with the trash icon.",
      command: '{ "title": "My first task", "completed": false }',
      language: "json",
    },
    {
      title: "Save the connection URL",
      text: "Put this line in your backend's .env file. The last part, crud_db, is the database name: change it for each project. Never commit .env to Git.",
      command: `MONGODB_URI=${URL}`,
      language: "ini",
    },
    {
      title: "Next time",
      text: "MongoDB starts with Windows, so there is nothing to do. If it isn't running, open Services and start MongoDB Server (MongoDB). In Compass, click Refresh to see new data.",
    },
  ],
  explore: exploreMongodb({
    title: "Open mongosh",
    text: "Run this in a terminal. If the command isn't found, mongosh is a separate download: install it, then open a new terminal.",
    link: { label: "Download mongosh", url: "https://www.mongodb.com/try/download/shell" },
    command: 'mongosh "mongodb://127.0.0.1:27017/crud_db"',
  }),
  connection: [
    ["Host", "127.0.0.1"],
    ["Port", "27017"],
    ["Database", "crud_db"],
    ["Username and password", "none"],
    ["URL", URL],
  ],
  troubleshooting: [
    { problem: "connect ECONNREFUSED 127.0.0.1:27017", fix: "MongoDB isn't running. Open Services and start MongoDB Server (MongoDB)." },
    { problem: "connect ECONNREFUSED ::1:27017", fix: "Your computer reads localhost as an IPv6 address. Write 127.0.0.1 instead of localhost in the URL." },
    { problem: "Get-Service cannot find a service named MongoDB", fix: "MongoDB was installed without the service. Run the installer again and keep \"Install MongoDB as a Service\" selected." },
    { problem: "crud_db doesn't show in Compass", fix: "MongoDB only shows a database once it has a collection. Save something from your app or repeat step 5, then click Refresh." },
    { problem: "Your data is in a database named test", fix: "The database name is missing at the end of MONGODB_URI. Add /crud_db." },
  ],
};

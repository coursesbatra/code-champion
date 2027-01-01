import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud-mongodb/nodejs.svg";

// The frontend looks exactly like the React-only lesson (same components and styles).
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-mongodb-nodejs/SKILL.md?raw";

// Backend code: demos/crud-mongodb/nodejs/backend
import packageJsonSrc from "../../demos/crud-mongodb/nodejs/backend/package.json?raw";
import envSrc from "../../demos/crud-mongodb/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/crud-mongodb/nodejs/backend/src/config/db.js?raw";
import modelSrc from "../../demos/crud-mongodb/nodejs/backend/src/models/task.model.js?raw";
import httpErrorSrc from "../../demos/crud-mongodb/nodejs/backend/src/utils/HttpError.js?raw";
import serviceSrc from "../../demos/crud-mongodb/nodejs/backend/src/services/task.service.js?raw";
import validateIdSrc from "../../demos/crud-mongodb/nodejs/backend/src/middlewares/validateId.js?raw";
import errorHandlerSrc from "../../demos/crud-mongodb/nodejs/backend/src/middlewares/errorHandler.js?raw";
import controllerSrc from "../../demos/crud-mongodb/nodejs/backend/src/controllers/task.controller.js?raw";
import routesSrc from "../../demos/crud-mongodb/nodejs/backend/src/routes/task.routes.js?raw";
import appSrc from "../../demos/crud-mongodb/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/crud-mongodb/nodejs/backend/src/server.js?raw";

// Frontend code: demos/crud-mongodb/nodejs/frontend
import taskTypeSrc from "../../demos/crud-mongodb/nodejs/frontend/src/types/task.ts?raw";
import taskApiSrc from "../../demos/crud-mongodb/nodejs/frontend/src/services/taskApi.ts?raw";
import useTasksSrc from "../../demos/crud-mongodb/nodejs/frontend/src/hooks/useTasks.ts?raw";
import taskAppSrc from "../../demos/crud-mongodb/nodejs/frontend/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud-mongodb/nodejs/frontend/src/components/TaskApp/TaskApp.module.css?raw";

const BACKEND_ENV = `PORT=8000
MONGODB_URI=mongodb://localhost:27017/crud_db
CORS_ORIGIN=http://localhost:5173`;

const FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

const SAMPLE_DOCUMENT = `{
  "_id": { "$oid": "6750c3e2a1b2c3d4e5f60718" },
  "title": "Buy milk",
  "completed": false,
  "createdAt": { "$date": "2026-12-11T09:30:00.000Z" },
  "updatedAt": { "$date": "2026-12-11T09:30:00.000Z" },
  "__v": 0
}`;

export const nodejsMongodbCrudLesson: Lesson = {
  title: "CRUD API with React + Express + MongoDB",
  subtitle: "Store tasks as documents in MongoDB, using Mongoose models.",

  // 1. What is it?
  whatIs: {
    summary:
      "MongoDB is a NoSQL database: instead of tables with rows, it stores documents that look like JSON. " +
      "That feels natural in JavaScript: a task in your code and a task in the database have the same shape. " +
      "In this lesson you build the same Task Manager API with Express, but store the tasks in MongoDB using Mongoose, " +
      "the most popular way to work with MongoDB in Node.js. The React app stays the same.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg",
      alt: "MongoDB logo",
      caption: "MongoDB: a document database",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD API: Express + MongoDB: User, then React, then Express API, then MongoDB. Below: the steps for create, read, update, delete.",
    },
    terms: [
      { term: "Document", meaning: "One record, stored like a JSON object. One task = one document." },
      { term: "Collection", meaning: "A group of documents, like a table. Our tasks live in the \"tasks\" collection." },
      { term: "ObjectId", meaning: "MongoDB's unique id for each document, a 24-character hex text like \"6750c3e2a1b2...\"." },
      { term: "NoSQL", meaning: "Databases that don't use SQL tables. No fixed columns: documents can grow new fields." },
      { term: "Mongoose", meaning: "A Node.js library that adds schemas, validation and easy queries on top of MongoDB." },
      { term: "Schema", meaning: "The rules for a document: field names, types, required fields, max length." },
      { term: "Model", meaning: "Built from a schema. Task.find(), Task.create()... are how you query the collection." },
      { term: "Timestamps", meaning: "A Mongoose option that adds createdAt and updatedAt to every document for you." },
    ],
    problemStatement:
      "Build the Task Manager API again, this time on MongoDB. Each task is a document with a title, " +
      "a completed flag and timestamps. Invalid input (an empty title or a bad id) must return a clear 400 error, " +
      "and the React app must work without any visual change.",
    goals: [
      "Understand documents, collections and ObjectIds, and how they differ from SQL tables",
      "Define a Mongoose schema with validation rules and timestamps",
      "Create, read, update and delete documents with a Mongoose model",
      "Turn Mongoose validation and cast errors into clean 400 responses",
      "Connect the same React frontend to the MongoDB-backed API",
    ],
    statusCodes: [200, 201, 204, 400, 404, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The React-only CRUD lesson",
      why: "We reuse its frontend. Doing the PostgreSQL version first helps, but it's not required.",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the API with the built-in --watch and --env-file. Mongoose 9 needs Node 20.19+.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "MongoDB 7+ (Docker, local install or Atlas)",
      why: "The database. Docker is one command; MongoDB Atlas has a free cloud database if you can't install anything.",
      check: "docker -v",
      link: "https://www.mongodb.com/try/download/community",
    },
    {
      name: "MongoDB Compass (optional)",
      why: "A free app to look inside your database and see each task document.",
      link: "https://www.mongodb.com/products/tools/compass",
    },
    {
      name: "An API client",
      why: "curl, Postman or Thunder Client, to test the API before the frontend.",
      check: "curl --version",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "The flow is the same as any REST API. The difference is at the end: instead of SQL, " +
      "the Mongoose model validates the document and MongoDB stores it as JSON.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React UI", icon: "⚛️" },
      { id: "api", label: "taskApi.ts", icon: "📡" },
      { id: "express", label: "Express route", icon: "🚦" },
      { id: "model", label: "Task model", icon: "📐" },
      { id: "db", label: "MongoDB", icon: "🍃" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "user", to: "ui", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "api", to: "express", label: "fetch sends POST /api/tasks with { title, completed }." },
          { from: "express", to: "model", label: "The service calls Task.create(): the schema checks the title." },
          { from: "model", to: "db", label: "MongoDB inserts the document and gives it a new ObjectId." },
          { from: "express", to: "api", label: "201 Created with { id, title, completed, createdAt, updatedAt }." },
          { from: "ui", to: "user", label: "React adds the task to the list." },
        ],
      },
      {
        name: "Read",
        steps: [
          { from: "user", to: "ui", label: "User opens the app and sees \"Loading tasks…\"." },
          { from: "api", to: "express", label: "fetch sends GET /api/tasks." },
          { from: "model", to: "db", label: "Task.find().sort({ createdAt: 1 }) reads every document." },
          { from: "express", to: "api", label: "200 OK: toJSON turns _id into id and hides __v." },
          { from: "ui", to: "user", label: "The tasks appear on screen." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "ui", label: "User edits a title or ticks the checkbox." },
          { from: "api", to: "express", label: "fetch sends PUT /api/tasks/6750c3e2... with the new values." },
          { from: "express", to: "model", label: "validateId checks the ObjectId, then findByIdAndUpdate runs the schema rules." },
          { from: "model", to: "db", label: "MongoDB updates the document; updatedAt changes automatically." },
          { from: "express", to: "api", label: "200 OK with the updated task (or 404 if the id doesn't exist)." },
          { from: "ui", to: "user", label: "The list shows the change." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "ui", label: "User clicks Delete." },
          { from: "api", to: "express", label: "fetch sends DELETE /api/tasks/6750c3e2..." },
          { from: "model", to: "db", label: "Task.findByIdAndDelete(id) removes the document." },
          { from: "express", to: "api", label: "204 No Content." },
          { from: "ui", to: "user", label: "The task disappears from the list." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Same layers as the PostgreSQL version, with one change: a Mongoose model replaces the SQL queries. " +
      "Validation now lives in the schema, so the rules are defined once, next to the data.",
    layers: [
      {
        name: "Frontend: React (port 5173)",
        description: "Unchanged UI. Ids are strings now, as in the React-only lesson.",
        items: ["TaskApp", "TaskForm", "TaskList", "useTasks", "taskApi.ts"],
      },
      {
        name: "Express: routes + middleware",
        description: "Matches the URL, checks the ObjectId, parses JSON, applies CORS.",
        items: ["task.routes.js", "validateId", "cors", "express.json"],
      },
      {
        name: "Controller",
        description: "Picks only title and completed from the body and sends the right status code.",
        items: ["task.controller.js"],
      },
      {
        name: "Service",
        description: "Calls the model and throws 404 when a document doesn't exist.",
        items: ["task.service.js"],
      },
      {
        name: "Model: Mongoose",
        description: "Schema rules (required, trim, maxlength), timestamps and JSON shape.",
        items: ["task.model.js"],
      },
      {
        name: "Database: MongoDB",
        description: "Stores each task as a document in the tasks collection.",
        items: ["crud_db → tasks collection"],
      },
    ],
    scenarios: [
      {
        title: "Create a task",
        given: "MongoDB and the API are running.",
        steps: ["POST /api/tasks with { \"title\": \"Buy milk\" }"],
        result: "201 Created with an id like \"6750c3e2a1b2c3d4e5f60718\", completed false and timestamps.",
      },
      {
        title: "Empty title",
        given: "Any state.",
        steps: ["POST /api/tasks with { \"title\": \"   \" }"],
        result: "400 with { message: \"Title is required.\" }: trim makes it empty, then required fails.",
      },
      {
        title: "Invalid id",
        given: "Any state.",
        steps: ["GET /api/tasks/123"],
        result: "400 with { message: \"Task id is not a valid MongoDB ObjectId.\" }",
      },
      {
        title: "Valid id that doesn't exist",
        given: "No document has id 000000000000000000000000.",
        steps: ["GET /api/tasks/000000000000000000000000"],
        result: "404 with { message: \"Task 000000000000000000000000 not found.\" }",
      },
      {
        title: "See the document in the database",
        given: "You created a task.",
        steps: ["Open MongoDB Compass → crud_db → tasks"],
        result: "The document shows _id, title, completed, createdAt, updatedAt and __v.",
      },
      {
        title: "Wrong type",
        given: "Task exists.",
        steps: ["PUT /api/tasks/:id with { \"title\": \"Read\", \"completed\": \"maybe\" }"],
        result: "400 with { message: \"Invalid value for \\\"completed\\\".\" }",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "HLD showed the layers. LLD (low-level design) opens them up: every module with its data and functions " +
      "(class diagram), and the exact order of function calls for one request (sequence diagrams). " +
      "Compare it with the PostgreSQL lesson: the pool and SQL are replaced by a Mongoose schema, a model and a collection, " +
      "and body validation moved from a middleware into the schema.",
    classDiagram: {
      classes: [
        {
          id: "server",
          name: "server.js",
          stereotype: "entry point",
          attributes: [],
          methods: ["+ await connectDB()", "+ app.listen(env.port)"],
          col: 0,
          row: 0,
        },
        {
          id: "api",
          name: "taskApi",
          stereotype: "frontend service",
          attributes: ["- API_URL: string"],
          methods: [
            "- request<T>(path, options): Promise<T>",
            "+ getAll(): Promise<Task[]>",
            "+ create(input): Promise<Task>",
            "+ update(id: string, input): Promise<Task>",
            "+ remove(id: string): Promise<void>",
          ],
          col: 0,
          row: 1,
        },
        {
          id: "hook",
          name: "useTasks",
          stereotype: "hook",
          attributes: ["- tasks: Task[]", "- loading: boolean", "- error: string"],
          methods: [
            "- run(action): Promise<void>",
            "+ createTask(input: TaskInput)",
            "+ updateTask(id: string, input)",
            "+ deleteTask(id: string)",
          ],
          col: 0,
          row: 2,
        },
        {
          id: "app",
          name: "app",
          stereotype: "Express app",
          attributes: [],
          methods: ["+ use(cors), use(express.json())", "+ get(\"/api/health\")", "+ use(\"/api/tasks\", taskRoutes)", "+ use(notFound), use(errorHandler)"],
          col: 1,
          row: 0,
        },
        {
          id: "routes",
          name: "taskRoutes",
          stereotype: "Router",
          attributes: [],
          methods: [
            "GET    /     → getAll",
            "GET    /:id  → validateId, getOne",
            "POST   /     → create",
            "PUT    /:id  → validateId, update",
            "DELETE /:id  → validateId, remove",
          ],
          col: 1,
          row: 1,
        },
        {
          id: "errors",
          name: "errorHandler",
          stereotype: "middleware",
          attributes: [],
          methods: [
            "+ notFound(req, res): void",
            "+ errorHandler(err, req, res, next): void",
            "  ValidationError, CastError → 400",
          ],
          col: 2,
          row: 0,
        },
        {
          id: "controller",
          name: "taskController",
          stereotype: "controller",
          attributes: [],
          methods: [
            "- readTask(body): { title, completed }",
            "+ getAll(req, res): Promise<void>",
            "+ getOne(req, res): Promise<void>",
            "+ create(req, res): Promise<void>",
            "+ update(req, res): Promise<void>",
            "+ remove(req, res): Promise<void>",
          ],
          col: 2,
          row: 1,
        },
        {
          id: "validateId",
          name: "validateId",
          stereotype: "middleware",
          attributes: [],
          methods: ["+ validateId(req, res, next): void", "  uses isObjectIdOrHexString(id)"],
          col: 2,
          row: 2,
        },
        {
          id: "httpError",
          name: "HttpError",
          stereotype: "class extends Error",
          attributes: ["+ status: number", "+ message: string"],
          methods: ["+ constructor(status, message)"],
          col: 3,
          row: 0,
        },
        {
          id: "service",
          name: "taskService",
          stereotype: "service",
          attributes: [],
          methods: [
            "+ findAll(): Promise<Task[]>",
            "+ findById(id): Promise<Task>",
            "+ create(input): Promise<Task>",
            "+ update(id, input): Promise<Task>",
            "+ remove(id): Promise<void>",
          ],
          col: 3,
          row: 1,
        },
        {
          id: "model",
          name: "Task",
          stereotype: "Mongoose model",
          attributes: [],
          methods: [
            "+ find(): Query<Task[]>",
            "+ findById(id): Query<Task | null>",
            "+ create(data): Promise<Task>",
            "+ findByIdAndUpdate(id, data, options)",
            "+ findByIdAndDelete(id)",
          ],
          col: 4,
          row: 1,
        },
        {
          id: "collection",
          name: "tasks",
          stereotype: "collection",
          attributes: ["_id: ObjectId", "title: string", "completed: boolean", "createdAt: Date", "updatedAt: Date", "__v: number"],
          methods: [],
          col: 4,
          row: 2,
        },
        {
          id: "schema",
          name: "taskSchema",
          stereotype: "Mongoose schema",
          attributes: [
            "+ title: String  required, trim, max 200",
            "+ completed: Boolean = false",
            "+ timestamps: true",
          ],
          methods: ["+ toJSON(): { id, title, completed, … }"],
          col: 5,
          row: 1,
        },
      ],
      relations: [
        { from: "server", to: "app", kind: "uses", label: "starts" },
        { from: "hook", to: "api", kind: "uses", label: "calls" },
        { from: "api", to: "routes", kind: "uses", label: "HTTP /api/tasks" },
        { from: "app", to: "routes", kind: "has", label: "mounts" },
        { from: "app", to: "errors", kind: "has", label: "last middleware" },
        { from: "routes", to: "controller", kind: "uses", label: "calls" },
        { from: "routes", to: "validateId", kind: "uses", label: "runs first" },
        { from: "controller", to: "service", kind: "uses", label: "calls" },
        { from: "service", to: "httpError", kind: "uses", label: "throws 404" },
        { from: "errors", to: "httpError", kind: "uses", label: "reads status" },
        { from: "service", to: "model", kind: "uses", label: "queries" },
        { from: "model", to: "schema", kind: "realizes", label: "built from" },
        { from: "model", to: "collection", kind: "has", label: "reads / writes" },
      ],
    },
    sequences: [
      {
        name: "Create a task (201)",
        participants: [
          { id: "hook", label: "useTasks" },
          { id: "api", label: "taskApi" },
          { id: "router", label: "taskRoutes" },
          { id: "controller", label: "taskController" },
          { id: "service", label: "taskService" },
          { id: "model", label: "Task model" },
          { id: "db", label: "MongoDB" },
        ],
        messages: [
          { from: "hook", to: "api", label: "create({ title, completed })" },
          { from: "api", to: "router", label: "POST /api/tasks" },
          { from: "router", to: "controller", label: "create(req, res)" },
          { from: "controller", to: "controller", label: "readTask(req.body)" },
          { from: "controller", to: "service", label: "create({ title, completed })" },
          { from: "service", to: "model", label: "Task.create(data)" },
          { from: "model", to: "model", label: "schema: trim, required, maxlength" },
          { from: "model", to: "db", label: "insertOne(document)" },
          { from: "db", to: "model", label: "_id: ObjectId", reply: true },
          { from: "model", to: "service", label: "Task document", reply: true },
          { from: "service", to: "controller", label: "task", reply: true },
          { from: "controller", to: "api", label: "201 toJSON() → { id, title, … }", reply: true },
          { from: "api", to: "hook", label: "Task → setTasks([...prev, task])", reply: true },
        ],
      },
      {
        name: "Wrong type (400)",
        participants: [
          { id: "client", label: "Client" },
          { id: "router", label: "taskRoutes" },
          { id: "controller", label: "taskController" },
          { id: "service", label: "taskService" },
          { id: "model", label: "Task model" },
          { id: "errors", label: "errorHandler" },
        ],
        messages: [
          { from: "client", to: "router", label: "PUT /api/tasks/:id { completed: \"maybe\" }" },
          { from: "router", to: "controller", label: "validateId ✓ → update(req, res)" },
          { from: "controller", to: "service", label: "update(id, { title, completed })" },
          { from: "service", to: "model", label: "findByIdAndUpdate(id, data, { runValidators })" },
          { from: "model", to: "model", label: "cast \"maybe\" → Boolean ✗" },
          { from: "model", to: "errors", label: "throw CastError (path: \"completed\")" },
          { from: "errors", to: "client", label: "400 { message: 'Invalid value for \"completed\".' }", reply: true },
        ],
      },
      {
        name: "Invalid id (400)",
        participants: [
          { id: "client", label: "Client" },
          { id: "router", label: "taskRoutes" },
          { id: "validateId", label: "validateId" },
          { id: "errors", label: "errorHandler" },
        ],
        messages: [
          { from: "client", to: "router", label: "GET /api/tasks/123" },
          { from: "router", to: "validateId", label: "validateId(req, res, next)" },
          { from: "validateId", to: "validateId", label: "isObjectIdOrHexString(\"123\") → false" },
          { from: "validateId", to: "errors", label: "throw HttpError(400)" },
          { from: "errors", to: "client", label: "400 { message: \"Task id is not a valid MongoDB ObjectId.\" }", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Single source of truth", how: "Validation rules live once, in the schema, and run for both create and update (runValidators: true)." },
      { principle: "Single responsibility", how: "Routes route, controllers speak HTTP, services use the model, the schema owns the data rules." },
      { principle: "Fail fast", how: "validateId rejects bad ids before a query; server.js doesn't listen until connectDB() succeeds." },
      { principle: "Never trust the client", how: "readTask() copies only title and completed, so _id, createdAt or extra fields can't be set." },
      { principle: "Stable API contract", how: "toJSON hides _id and __v, so the frontend gets the same shape as before: id, title, completed, timestamps." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
      { name: "MongoDB", version: "7+", why: "Stores the task documents", link: "https://www.mongodb.com/try/download/community" },
      { name: "Docker (optional)", version: "latest", why: "Run MongoDB with one command", link: "https://www.docker.com/" },
      { name: "MongoDB Atlas (optional)", version: "free tier", why: "A cloud MongoDB if you can't run one locally", link: "https://www.mongodb.com/atlas" },
      { name: "MongoDB Compass (optional)", version: "latest", why: "See your documents in a GUI", link: "https://www.mongodb.com/products/tools/compass" },
    ],
    dependencies: [
      { name: "express", kind: "dependency", why: "Backend: routes, middleware and JSON responses" },
      { name: "cors", kind: "dependency", why: "Backend: allow the React app (port 5173) to call the API" },
      { name: "mongoose", kind: "dependency", why: "Backend: connect to MongoDB, schemas, validation and queries" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: same as the React-only lesson; nothing extra" },
    ],
    databaseNote: (
      <>
        <b>Docker or Windows install: pick one.</b> With Docker, just run command 1. No Docker? Install{" "}
        <a href="https://www.mongodb.com/try/download/community" target="_blank" rel="noreferrer">
          MongoDB Community Server
        </a>{" "}
        on Windows (.msi), tick <i>Install MongoDB as a Service</i> so it runs on port 27017, and skip command 1.
        Can't install anything? Use a free MongoDB Atlas cluster and paste its connection string into{" "}
        <code>MONGODB_URI</code>.
      </>
    ),
    commands: [
      {
        label: "Start MongoDB with Docker (or use a local install / Atlas)",
        command: "docker run --name crud-mongo -p 27017:27017 -d mongo:8",
      },
      { label: "Create the project folder", command: "mkdir crud-mongodb-app\ncd crud-mongodb-app" },
      { label: "Create the backend and install its 3 dependencies", command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express cors mongoose" },
      { label: "Create the frontend (from the crud-mongodb-app folder)", command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install" },
    ],
    note:
      "No table to create: MongoDB creates the crud_db database and the tasks collection the first time you save a task.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "The same layers as the PostgreSQL version. The db/ folder with SQL is gone; a models/ folder with the Mongoose schema takes its place.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-mongodb-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js              # Reads .env settings
│   │   │   └── db.js               # Connects to MongoDB
│   │   ├── models/task.model.js    # NEW: schema + model
│   │   ├── utils/HttpError.js
│   │   ├── middlewares/
│   │   │   ├── validateId.js       # Checks the ObjectId
│   │   │   └── errorHandler.js     # Mongoose errors → 400
│   │   ├── services/task.service.js
│   │   ├── controllers/task.controller.js
│   │   ├── routes/task.routes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   └── package.json
└── frontend/                       # React app (ids are strings)`,
        },
      ],
    },
    {
      title: "Understand the data: a task document",
      description:
        "This is what one task looks like inside MongoDB. _id is created by MongoDB, createdAt/updatedAt by Mongoose timestamps, " +
        "and __v is Mongoose's internal version number. Our API will send a cleaner version: id instead of _id, without __v.",
      files: [{ file: "A document in the tasks collection", language: "json", code: SAMPLE_DOCUMENT }],
    },
    {
      title: "Backend: package.json scripts",
      description: "Only three dependencies. No database setup script is needed this time.",
      files: [{ file: "backend/package.json", language: "json", code: packageJsonSrc }],
    },
    {
      title: "Backend: .env and settings",
      description:
        "MONGODB_URI tells Mongoose where the database is. The last part (crud_db) is the database name. " +
        "For Atlas, paste the connection string from the Atlas dashboard instead.",
      files: [
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/src/config/env.js", language: "js", code: envSrc },
      ],
      tip: "Add .env and node_modules to .gitignore. An Atlas connection string contains your password.",
    },
    {
      title: "Backend: connect to MongoDB",
      description: "connectDB() runs once at startup. If MongoDB is not reachable, the server stops with a clear error.",
      files: [{ file: "backend/src/config/db.js", language: "js", code: dbSrc }],
    },
    {
      title: "Backend: the Task schema and model",
      description:
        "The schema is the heart of this lesson. required, trim and maxlength replace our hand-written validation. " +
        "timestamps adds createdAt and updatedAt. toJSON shapes what the API sends: an id string, no _id, no __v.",
      files: [{ file: "backend/src/models/task.model.js", language: "js", code: modelSrc }],
      tip: "mongoose.model(\"Task\", ...) uses the collection \"tasks\": Mongoose lowercases and pluralizes the name.",
    },
    {
      title: "Backend: the service",
      description:
        "Every database call is one Mongoose method: find, findById, create, findByIdAndUpdate, findByIdAndDelete. " +
        "returnDocument: \"after\" returns the task after the update, and runValidators applies the schema rules to updates too.",
      files: [
        { file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc },
        { file: "backend/src/services/task.service.js", language: "js", code: serviceSrc },
      ],
      tip: "Mongoose doesn't run schema validators on updates unless you pass runValidators: true. Easy to forget!",
    },
    {
      title: "Backend: check ids and handle Mongoose errors",
      description:
        "validateId rejects ids that can't be an ObjectId before touching the database. " +
        "The error handler turns Mongoose's ValidationError and CastError into friendly 400 messages.",
      files: [
        { file: "backend/src/middlewares/validateId.js", language: "js", code: validateIdSrc },
        { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
      ],
    },
    {
      title: "Backend: controller and routes",
      description:
        "readTask() copies only title and completed from the body, so a client can't overwrite fields like createdAt.",
      files: [
        { file: "backend/src/controllers/task.controller.js", language: "js", code: controllerSrc },
        { file: "backend/src/routes/task.routes.js", language: "js", code: routesSrc },
      ],
    },
    {
      title: "Backend: build and start the app",
      description: "server.js waits for the database connection (top-level await), then starts listening.",
      files: [
        { file: "backend/src/app.js", language: "js", code: appSrc },
        { file: "backend/src/server.js", language: "js", code: serverSrc },
      ],
      command: "npm run dev",
      tip: "You should see \"✅ Connected to MongoDB database \\\"crud_db\\\"\" and then \"🚀 API running\".",
    },
    {
      title: "Backend: test every endpoint with curl",
      description: "Copy the id from the first response and use it in the next commands.",
      files: [
        {
          file: "Terminal",
          language: "bash",
          code: `# Create (201): copy the "id" from the response
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'

# Read all (200) and one (200)
curl http://localhost:8000/api/tasks
curl http://localhost:8000/api/tasks/<id>

# Update (200)
curl -X PUT http://localhost:8000/api/tasks/<id> -H "Content-Type: application/json" -d '{"title":"Buy oat milk","completed":true}'

# Errors: empty title (400), bad id (400), unknown id (404)
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'
curl http://localhost:8000/api/tasks/123
curl http://localhost:8000/api/tasks/000000000000000000000000

# Delete (204)
curl -i -X DELETE http://localhost:8000/api/tasks/<id>`,
        },
      ],
      tip: "On Windows PowerShell use curl.exe. Open MongoDB Compass to watch the documents change.",
    },
    {
      title: "Frontend: copy the React app and set the API URL",
      description:
        "Copy src/ from the React-only lesson (Button, TaskForm and TaskList stay exactly the same: ids are strings again). " +
        "Delete services/taskStorage.ts and create frontend/.env.",
      files: [{ file: "frontend/.env", language: "ini", code: FRONTEND_ENV }],
    },
    {
      title: "Frontend: the Task type",
      description: "The id is MongoDB's ObjectId as a string, and Mongoose also sends updatedAt.",
      files: [{ file: "frontend/src/types/task.ts", language: "ts", code: taskTypeSrc }],
    },
    {
      title: "Frontend: the API client and async hook",
      description:
        "Exactly the same pattern as the PostgreSQL lesson: taskApi.ts calls the API, useTasks updates state only after the server succeeds.",
      files: [
        { file: "frontend/src/services/taskApi.ts", language: "ts", code: taskApiSrc },
        { file: "frontend/src/hooks/useTasks.ts", language: "ts", code: useTasksSrc },
      ],
    },
    {
      title: "Frontend: loading and error states",
      description: "TaskApp shows \"Loading tasks…\" and a red error box, for example when the backend is stopped.",
      files: [
        { file: "frontend/src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "Run both apps and test every scenario",
      description:
        "Keep the backend running, start the frontend in a second terminal and open http://localhost:5173. " +
        "Add, edit, tick and delete tasks, then check the documents in Compass.",
      command: "cd frontend\nnpm run dev",
      tip: "DevTools (F12) → Network shows each request and the JSON with the MongoDB id.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React-only version; every task is now a MongoDB document. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (backend + frontend) in your own folder.",
    screenshots: [
      {
        src: listScreenshot,
        alt: "Task Manager with four tasks loaded from the MongoDB API, one marked as done",
        caption: "Tasks loaded from MongoDB (GET /api/tasks).",
      },
      {
        src: editScreenshot,
        alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
        caption: "Saving an edit sends PUT /api/tasks/:id; updatedAt changes.",
      },
    ],
    skill: {
      name: "crud-mongodb-nodejs",
      description:
        "Asks for your MongoDB URI (local or Atlas, no Docker or installs), then sets up and builds the Express + Mongoose API and the React frontend, and tests every endpoint.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a priority field (low / medium / high) using an enum in the schema.",
      "Add GET /api/tasks?completed=true using Task.find({ completed: true }).",
      "Add tags: an array of strings in the schema, and show them in the UI.",
      "Compare: what was easier with PostgreSQL, and what with MongoDB?",
    ],
  },
};

export default nodejsMongodbCrudLesson;

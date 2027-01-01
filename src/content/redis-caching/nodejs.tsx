import type { Lesson } from "../../types/lesson";

// Same task list as the React-only lesson; this project adds a cache status bar above it.
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The whole project on one page.
import overviewDiagram from "../../assets/diagrams/redis-caching/overview.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/redis-caching-nodejs/SKILL.md?raw";

// Backend code: demos/redis-caching/nodejs/backend
import packageJsonSrc from "../../demos/redis-caching/nodejs/backend/package.json?raw";
import envSrc from "../../demos/redis-caching/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/redis-caching/nodejs/backend/src/config/db.js?raw";
import redisSrc from "../../demos/redis-caching/nodejs/backend/src/config/redis.js?raw";
import modelSrc from "../../demos/redis-caching/nodejs/backend/src/models/task.model.js?raw";
import httpErrorSrc from "../../demos/redis-caching/nodejs/backend/src/utils/HttpError.js?raw";
import cacheServiceSrc from "../../demos/redis-caching/nodejs/backend/src/services/cache.service.js?raw";
import taskServiceSrc from "../../demos/redis-caching/nodejs/backend/src/services/task.service.js?raw";
import validateIdSrc from "../../demos/redis-caching/nodejs/backend/src/middlewares/validateId.js?raw";
import errorHandlerSrc from "../../demos/redis-caching/nodejs/backend/src/middlewares/errorHandler.js?raw";
import controllerSrc from "../../demos/redis-caching/nodejs/backend/src/controllers/task.controller.js?raw";
import routesSrc from "../../demos/redis-caching/nodejs/backend/src/routes/task.routes.js?raw";
import appSrc from "../../demos/redis-caching/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/redis-caching/nodejs/backend/src/server.js?raw";

// Frontend code: demos/redis-caching/nodejs/frontend
import indexHtmlSrc from "../../demos/redis-caching/nodejs/frontend/index.html?raw";
import mainSrc from "../../demos/redis-caching/nodejs/frontend/src/main.tsx?raw";
import indexCssSrc from "../../demos/redis-caching/nodejs/frontend/src/index.css?raw";
import reactAppSrc from "../../demos/redis-caching/nodejs/frontend/src/App.tsx?raw";
import taskTypeSrc from "../../demos/redis-caching/nodejs/frontend/src/types/task.ts?raw";
import taskApiSrc from "../../demos/redis-caching/nodejs/frontend/src/services/taskApi.ts?raw";
import useTasksSrc from "../../demos/redis-caching/nodejs/frontend/src/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/redis-caching/nodejs/frontend/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/redis-caching/nodejs/frontend/src/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskList/TaskList.module.css?raw";
import statusBarSrc from "../../demos/redis-caching/nodejs/frontend/src/components/CacheStatusBar/CacheStatusBar.tsx?raw";
import statusBarCssSrc from "../../demos/redis-caching/nodejs/frontend/src/components/CacheStatusBar/CacheStatusBar.module.css?raw";
import taskAppSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/redis-caching/nodejs/frontend/src/components/TaskApp/TaskApp.module.css?raw";

const BACKEND_ENV = `PORT=8000
MONGODB_URI=mongodb://localhost:27017/redis_tasks_db
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=60
CORS_ORIGIN=http://localhost:5173`;

const FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

export const nodejsRedisCachingLesson: Lesson = {
  title: "Redis Caching with React + Express + MongoDB",
  subtitle: "Make a CRUD API answer faster by keeping copies of its data in Redis.",

  // 1. What is it?
  whatIs: {
    summary:
      "Many apps read the same data again and again. Asking the database every time is extra work. " +
      "A cache keeps a copy of the answer in a faster place. Redis is a popular choice because it keeps its data in memory. " +
      "In this lesson you build a Task Manager where MongoDB stores the tasks and Redis holds temporary copies for reading. " +
      "The screen shows where each answer came from, so you can watch the cache work.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg",
      alt: "Redis logo",
      caption: "Redis: an in-memory data store",
    },
    overview: {
      src: overviewDiagram,
      alt: "Diagram of the project: React calls the Express API, which checks Redis first and reads MongoDB on a miss. Writes go to MongoDB and then delete the old copies from Redis.",
      caption: "The whole project on one page. Click to open it full size.",
    },
    terms: [
      { term: "Cache", meaning: "A fast place for copies of data. You can empty it at any time without losing anything." },
      { term: "Redis", meaning: "A data store that keeps its data in memory. You save a value under a key and read it by that key." },
      { term: "Key", meaning: "The name of a saved value. We use \"tasks:all\" for the list and \"tasks:<id>\" for one task." },
      { term: "Cache hit", meaning: "The key is in Redis, so MongoDB is not asked." },
      { term: "Cache miss", meaning: "The key is not in Redis. We read MongoDB and save a copy for next time." },
      { term: "Cache-aside", meaning: "The pattern in this lesson: the app checks the cache first and loads from the database on a miss." },
      { term: "TTL", meaning: "Time to live: how many seconds a key lives before Redis deletes it. Ours is 60 seconds." },
      { term: "Invalidation", meaning: "Deleting a cached copy because the real data changed." },
      { term: "Stale data", meaning: "An old copy that no longer matches the database." },
    ],
    problemStatement:
      "The task list is read much more often than it changes, but every read goes to the database. " +
      "Build a CRUD API that answers repeated reads from Redis and never keeps showing an old list after a change. " +
      "If Redis stops, the app must keep working with MongoDB alone.",
    goals: [
      "Connect an Express API to Redis with the official Node.js client",
      "Cache GET requests with the cache-aside pattern and a TTL",
      "Clear the right keys after every create, update and delete",
      "See cache hits and misses with an X-Cache header and in the React app",
      "Keep the API working when Redis is down",
    ],
    statusCodes: [200, 201, 204, 400, 404, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "Basic Express and React",
      why: "You should know what a route and a component are. The CRUD API + MongoDB lesson is good preparation, but every file you need is here.",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the API, with the built-in --watch and --env-file options.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "MongoDB 7+ (Docker, local install or Atlas)",
      why: "The main database: it stores the tasks permanently.",
      link: "https://www.mongodb.com/try/download/community",
    },
    {
      name: "Redis 7+ (Docker, WSL or Redis Cloud)",
      why: "The cache. Docker is the easiest way on Windows.",
      link: "https://redis.io/docs/latest/operate/oss_and_stack/install/",
    },
    {
      name: "Docker (optional)",
      why: "Starts MongoDB and Redis with one command each.",
      check: "docker -v",
      link: "https://www.docker.com/",
    },
    {
      name: "An API client",
      why: "curl, Postman or Thunder Client, to see the X-Cache header before the frontend exists.",
      check: "curl --version",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Reads ask Redis first. Writes go to MongoDB first, and then delete the old copies from Redis. " +
      "Play \"Read: miss\" and then \"Read: hit\" to see the difference.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React UI", icon: "⚛️" },
      { id: "express", label: "Express API", icon: "🚦" },
      { id: "cache", label: "Redis", icon: "⚡" },
      { id: "db", label: "MongoDB", icon: "🍃" },
    ],
    flows: [
      {
        name: "Read: miss",
        steps: [
          { from: "user", to: "ui", label: "User opens the app for the first time." },
          { from: "ui", to: "express", label: "fetch sends GET /api/tasks." },
          { from: "express", to: "cache", label: "GET tasks:all" },
          { from: "cache", to: "express", label: "null: the key doesn't exist. This is a miss." },
          { from: "express", to: "db", label: "Task.find() reads the tasks from MongoDB." },
          { from: "express", to: "cache", label: "SETEX tasks:all 60 [...] saves a copy for 60 seconds." },
          { from: "express", to: "ui", label: "200 OK with the tasks and X-Cache: MISS." },
        ],
      },
      {
        name: "Read: hit",
        steps: [
          { from: "user", to: "ui", label: "User clicks Reload within 60 seconds." },
          { from: "ui", to: "express", label: "fetch sends GET /api/tasks again." },
          { from: "express", to: "cache", label: "GET tasks:all" },
          { from: "cache", to: "express", label: "The saved list. MongoDB is not asked at all." },
          { from: "express", to: "ui", label: "200 OK with the same tasks and X-Cache: HIT." },
        ],
      },
      {
        name: "Create",
        steps: [
          { from: "user", to: "ui", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "ui", to: "express", label: "fetch sends POST /api/tasks." },
          { from: "express", to: "db", label: "Task.create() checks and saves the task." },
          { from: "express", to: "cache", label: "DEL tasks:all, because the saved list is now old." },
          { from: "express", to: "ui", label: "201 Created with the new task." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "ui", label: "User edits a title or ticks the checkbox." },
          { from: "ui", to: "express", label: "fetch sends PUT /api/tasks/:id." },
          { from: "express", to: "db", label: "findByIdAndUpdate() saves the change." },
          { from: "express", to: "cache", label: "DEL tasks:all tasks:<id>: both copies are old." },
          { from: "express", to: "ui", label: "200 OK with the updated task." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "ui", label: "User clicks Delete." },
          { from: "ui", to: "express", label: "fetch sends DELETE /api/tasks/:id." },
          { from: "express", to: "db", label: "findByIdAndDelete() removes the task." },
          { from: "express", to: "cache", label: "DEL tasks:all tasks:<id>" },
          { from: "express", to: "ui", label: "204 No Content." },
        ],
      },
      {
        name: "Redis is down",
        steps: [
          { from: "ui", to: "express", label: "fetch sends GET /api/tasks." },
          { from: "express", to: "cache", label: "GET tasks:all fails at once. The error is logged." },
          { from: "express", to: "db", label: "The API reads MongoDB instead." },
          { from: "express", to: "ui", label: "200 OK with X-Cache: BYPASS. The user still gets the tasks." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "MongoDB is the source of truth: it always has the real data. Redis sits beside it and only holds copies. " +
      "Controllers, routes and the model don't know how the cache works: that code is in one file.",
    layers: [
      {
        name: "Frontend: React (port 5173)",
        description: "The task list, plus a bar that shows HIT, MISS or BYPASS and the time of the last read.",
        items: ["TaskApp", "CacheStatusBar", "TaskForm", "TaskList", "useTasks", "taskApi.ts"],
      },
      {
        name: "Express: routes + middleware (port 8000)",
        description: "Matches the URL, checks the id, and lets the browser read the X-Cache header.",
        items: ["task.routes.js", "validateId", "cors", "errorHandler"],
      },
      {
        name: "Controller",
        description: "Reads the request, sends the status code and sets X-Cache.",
        items: ["task.controller.js"],
      },
      {
        name: "Services",
        description: "The task service decides what to cache and what to clear. The cache service talks to Redis.",
        items: ["task.service.js", "cache.service.js"],
      },
      {
        name: "Cache: Redis (port 6379)",
        description: "Temporary JSON copies that expire after 60 seconds.",
        items: ["tasks:all", "tasks:<id>"],
      },
      {
        name: "Database: MongoDB (port 27017)",
        description: "Stores every task permanently.",
        items: ["redis_tasks_db → tasks collection"],
      },
    ],
    scenarios: [
      {
        title: "The second read is a hit",
        given: "The cache is empty.",
        steps: ["GET /api/tasks", "GET /api/tasks again within 60 seconds"],
        result: "The first response has X-Cache: MISS and the second has X-Cache: HIT. The JSON is the same.",
      },
      {
        title: "A new task appears at once",
        given: "The list is cached.",
        steps: ["POST /api/tasks with { \"title\": \"Buy milk\" }", "GET /api/tasks"],
        result: "The GET is a MISS and includes \"Buy milk\", because the create deleted tasks:all.",
      },
      {
        title: "An update clears two keys",
        given: "The list and the task are both cached.",
        steps: ["PUT /api/tasks/:id with a new title", "GET /api/tasks", "GET /api/tasks/:id"],
        result: "Both reads are a MISS and show the new title.",
      },
      {
        title: "The TTL runs out",
        given: "The list is cached and nobody changes a task.",
        steps: ["Wait more than 60 seconds", "GET /api/tasks"],
        result: "MISS: Redis deleted the key by itself.",
      },
      {
        title: "Redis stops",
        given: "The API is running.",
        steps: ["docker stop cache-redis", "GET /api/tasks", "docker start cache-redis"],
        result: "200 OK with X-Cache: BYPASS. When Redis is back, hits return without restarting the API.",
      },
      {
        title: "A task that doesn't exist",
        given: "No task has id 000000000000000000000000.",
        steps: ["GET /api/tasks/000000000000000000000000"],
        result: "404 with { message: \"Task 000000000000000000000000 not found.\" }. Errors are never cached.",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The class diagram shows every module and who calls whom. Look at taskService: it uses the Task model for the real data " +
      "and cacheService for the copies. The sequence diagrams show the exact order of calls for a miss, a hit and an update.",
    classDiagram: {
      classes: [
        {
          id: "server",
          name: "server.js",
          stereotype: "entry point",
          attributes: [],
          methods: ["+ connectRedis()", "+ await connectDB()", "+ app.listen(env.port)"],
          col: 0,
          row: 0,
        },
        {
          id: "api",
          name: "taskApi",
          stereotype: "frontend service",
          attributes: ["- API_URL: string"],
          methods: [
            "- send(path, options): Promise<Response>",
            "+ getAll(): Promise<{ tasks, readInfo }>",
            "+ create(input): Promise<Task>",
            "+ update(id, input): Promise<Task>",
            "+ remove(id): Promise<void>",
          ],
          col: 0,
          row: 1,
        },
        {
          id: "hook",
          name: "useTasks",
          stereotype: "hook",
          attributes: ["- tasks: Task[]", "- readInfo: ReadInfo | null", "- loading: boolean", "- error: string"],
          methods: [
            "- run(action): Promise<void>",
            "+ loadTasks()",
            "+ createTask(input)",
            "+ updateTask(id, input)",
            "+ deleteTask(id)",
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
          methods: ["+ notFound(req, res): void", "+ errorHandler(err, req, res, next): void"],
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
            "- sendWithCacheHeader(res, { data, cache })",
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
          id: "service",
          name: "taskService",
          stereotype: "service",
          attributes: ["- TASK_LIST_KEY = \"tasks:all\""],
          methods: [
            "- getTaskKey(id): string",
            "- deleteTaskListFromCache()",
            "- deleteTaskAndListFromCache(id)",
            "+ findAll(): Promise<{ data, cache }>",
            "+ findById(id): Promise<{ data, cache }>",
            "+ create(input): Promise<Task>",
            "+ update(id, input): Promise<Task>",
            "+ remove(id): Promise<void>",
          ],
          col: 3,
          row: 1,
        },
        {
          id: "cache",
          name: "cacheService",
          stereotype: "service",
          attributes: [],
          methods: [
            "- getFromCache(key): Promise<value | null>",
            "- saveToCache(key, value): Promise<void>",
            "+ getFromCacheOrDatabase(key, loadFromDatabase)",
            "+ deleteFromCache(cacheKeys): Promise<void>",
          ],
          col: 3,
          row: 2,
        },
        {
          id: "model",
          name: "Task",
          stereotype: "Mongoose model",
          attributes: ["title: String  required, max 200", "completed: Boolean = false", "createdAt, updatedAt: Date"],
          methods: ["+ find()", "+ findById(id)", "+ create(data)", "+ findByIdAndUpdate(id, data, options)", "+ findByIdAndDelete(id)"],
          col: 4,
          row: 1,
        },
        {
          id: "redis",
          name: "redis",
          stereotype: "Redis client",
          attributes: ["+ isReady: boolean"],
          methods: ["+ get(key)", "+ setEx(key, seconds, value)", "+ del(keys)"],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "server", to: "app", kind: "uses", label: "starts" },
        { from: "hook", to: "api", kind: "uses", label: "calls" },
        { from: "api", to: "routes", kind: "uses", label: "HTTP /api/tasks" },
        { from: "app", to: "routes", kind: "has", label: "mounts" },
        { from: "app", to: "errors", kind: "has", label: "last middleware" },
        { from: "routes", to: "controller", kind: "uses", label: "calls" },
        { from: "controller", to: "service", kind: "uses", label: "calls" },
        { from: "service", to: "model", kind: "uses", label: "real data" },
        { from: "service", to: "cache", kind: "uses", label: "copies" },
        { from: "cache", to: "redis", kind: "uses", label: "get / setEx / del" },
      ],
    },
    sequences: [
      {
        name: "Read the list: miss",
        participants: [
          { id: "api", label: "taskApi" },
          { id: "controller", label: "taskController" },
          { id: "service", label: "taskService" },
          { id: "cache", label: "cacheService" },
          { id: "redis", label: "Redis" },
          { id: "db", label: "MongoDB" },
        ],
        messages: [
          { from: "api", to: "controller", label: "GET /api/tasks" },
          { from: "controller", to: "service", label: "findAll()" },
          { from: "service", to: "cache", label: "getFromCacheOrDatabase(\"tasks:all\", …)" },
          { from: "cache", to: "redis", label: "get(\"tasks:all\")" },
          { from: "redis", to: "cache", label: "null", reply: true },
          { from: "cache", to: "db", label: "loadFromDatabase() → Task.find()" },
          { from: "db", to: "cache", label: "tasks", reply: true },
          { from: "cache", to: "redis", label: "setEx(\"tasks:all\", 60, json)" },
          { from: "redis", to: "cache", label: "OK", reply: true },
          { from: "cache", to: "service", label: "{ data, cache: \"MISS\" }", reply: true },
          { from: "service", to: "controller", label: "{ data, cache }", reply: true },
          { from: "controller", to: "api", label: "200, X-Cache: MISS", reply: true },
        ],
      },
      {
        name: "Read the list: hit",
        participants: [
          { id: "api", label: "taskApi" },
          { id: "controller", label: "taskController" },
          { id: "service", label: "taskService" },
          { id: "cache", label: "cacheService" },
          { id: "redis", label: "Redis" },
        ],
        messages: [
          { from: "api", to: "controller", label: "GET /api/tasks" },
          { from: "controller", to: "service", label: "findAll()" },
          { from: "service", to: "cache", label: "getFromCacheOrDatabase(\"tasks:all\", …)" },
          { from: "cache", to: "redis", label: "get(\"tasks:all\")" },
          { from: "redis", to: "cache", label: "JSON text", reply: true },
          { from: "cache", to: "cache", label: "JSON.parse(text)" },
          { from: "cache", to: "service", label: "{ data, cache: \"HIT\" }", reply: true },
          { from: "service", to: "controller", label: "{ data, cache }", reply: true },
          { from: "controller", to: "api", label: "200, X-Cache: HIT", reply: true },
        ],
      },
      {
        name: "Update and delete old copies",
        participants: [
          { id: "api", label: "taskApi" },
          { id: "controller", label: "taskController" },
          { id: "service", label: "taskService" },
          { id: "db", label: "MongoDB" },
          { id: "cache", label: "cacheService" },
          { id: "redis", label: "Redis" },
        ],
        messages: [
          { from: "api", to: "controller", label: "PUT /api/tasks/:id" },
          { from: "controller", to: "service", label: "update(id, { title, completed })" },
          { from: "service", to: "db", label: "findByIdAndUpdate(id, data, options)" },
          { from: "db", to: "service", label: "updated task", reply: true },
          { from: "service", to: "cache", label: "deleteFromCache([\"tasks:<id>\", \"tasks:all\"])" },
          { from: "cache", to: "redis", label: "del([\"tasks:<id>\", \"tasks:all\"])" },
          { from: "redis", to: "cache", label: "number of deleted keys", reply: true },
          { from: "service", to: "controller", label: "task", reply: true },
          { from: "controller", to: "api", label: "200 updated task", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "One source of truth", how: "Writes go to MongoDB first. Redis only holds copies, so losing the cache never loses a task." },
      { principle: "Delete, don't update, the cache", how: "After a write we delete the keys. The next read builds a fresh copy, so there is only one place that fills the cache." },
      { principle: "The TTL is a safety net", how: "If a read and a write happen at the same moment, or a delete fails because Redis is down, an old copy can stay in Redis. It disappears after 60 seconds at most." },
      { principle: "The cache is optional", how: "cacheService catches Redis errors, and disableOfflineQueue makes them fail at once, so users don't wait for a broken cache." },
      { principle: "Single responsibility", how: "Only cacheService reads and writes Redis. To change the caching pattern, you edit one file." },
      { principle: "Make it visible", how: "The X-Cache header shows HIT, MISS or BYPASS, so you can check the cache instead of guessing." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
      { name: "MongoDB", version: "7+", why: "Stores the tasks permanently", link: "https://www.mongodb.com/try/download/community" },
      { name: "Redis", version: "7+", why: "Holds the cached copies", link: "https://redis.io/docs/latest/operate/oss_and_stack/install/" },
      { name: "Docker (optional)", version: "latest", why: "Starts MongoDB and Redis with one command each", link: "https://www.docker.com/" },
      { name: "Redis Insight (optional)", version: "latest", why: "See the keys and their TTL in an app", link: "https://redis.io/insight/" },
    ],
    dependencies: [
      { name: "express", kind: "dependency", why: "Backend: routes, middleware and JSON responses" },
      { name: "cors", kind: "dependency", why: "Backend: lets the React app call the API and read X-Cache" },
      { name: "mongoose", kind: "dependency", why: "Backend: connects to MongoDB, with schemas and validation" },
      { name: "redis", kind: "dependency", why: "Backend: the official Redis client for Node.js" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: included in the Vite template; nothing extra" },
    ],
    databaseNote: (
      <>
        <b>With Docker, run commands 1 and 2.</b> If you have containers from before, start them with{" "}
        <code>docker start cache-mongo cache-redis</code>. If MongoDB already runs on port 27017, skip command 1.
        <br />
        <b>No Docker?</b> Install{" "}
        <a href="https://www.mongodb.com/try/download/community" target="_blank" rel="noreferrer">
          MongoDB Community Server
        </a>{" "}
        or use MongoDB Atlas. For Redis on Windows, install it inside WSL, or create a free{" "}
        <a href="https://redis.io/cloud/" target="_blank" rel="noreferrer">
          Redis Cloud
        </a>{" "}
        database. Then put your own addresses in <code>MONGODB_URI</code> and <code>REDIS_URL</code>.
      </>
    ),
    commands: [
      { label: "Start MongoDB with Docker", command: "docker run --name cache-mongo -p 27017:27017 -d mongo:8" },
      { label: "Start Redis with Docker", command: "docker run --name cache-redis -p 6379:6379 -d redis:8" },
      { label: "Check Redis: it must answer PONG", command: "docker exec cache-redis redis-cli ping" },
      { label: "Create the project folder", command: "mkdir redis-caching-app\ncd redis-caching-app" },
      { label: "Create the backend and install its 4 dependencies", command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express cors mongoose redis" },
      { label: "Create the frontend (from the redis-caching-app folder)", command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install" },
    ],
    note:
      "There is nothing to create inside MongoDB or Redis. The database appears when you save the first task, and the keys appear on the first read.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description: "A normal Express API with layers, plus two files for Redis: config/redis.js connects, and services/cache.service.js does the caching.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `redis-caching-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js              # Reads .env settings
│   │   │   ├── db.js               # Connects to MongoDB
│   │   │   └── redis.js            # Connects to Redis
│   │   ├── models/task.model.js    # Schema + model
│   │   ├── utils/HttpError.js
│   │   ├── services/
│   │   │   ├── cache.service.js    # Read, save and delete in Redis
│   │   │   └── task.service.js     # CRUD + cache keys
│   │   ├── middlewares/
│   │   │   ├── validateId.js
│   │   │   └── errorHandler.js
│   │   ├── controllers/task.controller.js
│   │   ├── routes/task.routes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   ├── .gitignore
│   └── package.json
└── frontend/
    ├── .env
    ├── index.html
    └── src/
        ├── types/task.ts
        ├── services/taskApi.ts
        ├── hooks/useTasks.ts
        ├── components/
        │   ├── Button/
        │   ├── TaskForm/
        │   ├── TaskList/
        │   ├── CacheStatusBar/     # HIT / MISS + Reload
        │   └── TaskApp/
        ├── App.tsx
        ├── index.css
        └── main.tsx`,
        },
      ],
    },
    {
      title: "Backend: package.json and settings",
      description:
        "REDIS_URL is the address of Redis. CACHE_TTL_SECONDS is how long a copy may live: a longer time gives more hits, a shorter time gives fresher data.",
      files: [
        { file: "backend/package.json", language: "json", code: packageJsonSrc },
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/.gitignore", language: "text", code: "node_modules\n.env" },
        { file: "backend/src/config/env.js", language: "js", code: envSrc },
      ],
      tip: "Atlas and Redis Cloud URLs contain your password. That is why .env is in .gitignore.",
    },
    {
      title: "Backend: connect to MongoDB and Redis",
      description:
        "The two connections are different on purpose. The API needs MongoDB, so we wait for it. Redis is only a helper, so we start connecting and move on.",
      files: [
        { file: "backend/src/config/db.js", language: "js", code: dbSrc },
        { file: "backend/src/config/redis.js", language: "js", code: redisSrc },
      ],
      tip: "Don't remove the \"error\" listener. Without it, Node.js stops when the Redis connection is lost.",
    },
    {
      title: "Backend: the Task model",
      description: "The schema checks the title and adds timestamps. toJSON decides what the API sends, and also what we save in Redis, because we save JSON.",
      files: [{ file: "backend/src/models/task.model.js", language: "js", code: modelSrc }],
    },
    {
      title: "Backend: the cache service (the heart of this lesson)",
      description:
        "Each function name says what it does. getFromCacheOrDatabase() is cache-aside: look in Redis, load from the database on a miss, and save a copy with a TTL. " +
        "deleteFromCache() deletes the exact keys you give it. Both catch Redis errors, so a broken cache never breaks the app.",
      files: [{ file: "backend/src/services/cache.service.js", language: "js", code: cacheServiceSrc }],
      tip: "loadFromDatabase() is called outside the try blocks. A database error or a 404 must reach the error handler, not be hidden as a cache problem.",
    },
    {
      title: "Backend: CRUD with caching",
      description:
        "Reads use getFromCacheOrDatabase(). A create saves in MongoDB and then calls deleteTaskListFromCache(). An update or delete calls deleteTaskAndListFromCache(id). " +
        "Ask yourself for each write: which saved copies are wrong now? After a create it is the list. After an update or delete it is the list and that task.",
      files: [
        { file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc },
        { file: "backend/src/services/task.service.js", language: "js", code: taskServiceSrc },
      ],
      tip: "Try it: comment out deleteTaskAndListFromCache(id) in update(), change a title and read the list again. You get the old title. That is stale data.",
    },
    {
      title: "Backend: check ids and handle errors",
      description: "validateId stops bad ids before they reach Redis or MongoDB. The error handler sends every error as { message }.",
      files: [
        { file: "backend/src/middlewares/validateId.js", language: "js", code: validateIdSrc },
        { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
      ],
    },
    {
      title: "Backend: controller and routes",
      description: "sendWithCacheHeader() puts HIT, MISS or BYPASS in the X-Cache header. The JSON body stays the same in all three cases.",
      files: [
        { file: "backend/src/controllers/task.controller.js", language: "js", code: controllerSrc },
        { file: "backend/src/routes/task.routes.js", language: "js", code: routesSrc },
      ],
    },
    {
      title: "Backend: build and start the app",
      description:
        "Browsers hide custom headers from JavaScript on another port. exposedHeaders in the CORS settings allows our React app to read X-Cache.",
      files: [
        { file: "backend/src/app.js", language: "js", code: appSrc },
        { file: "backend/src/server.js", language: "js", code: serverSrc },
      ],
      command: "npm run dev",
      tip: "You should see a ✅ line for Redis, a ✅ line for MongoDB and then \"🚀 API running\".",
    },
    {
      title: "Backend: watch the cache with curl",
      description: "The -i option shows the response headers. Look for X-Cache.",
      files: [
        {
          file: "Terminal",
          language: "bash",
          code: `# Create (201): copy the "id" from the response
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'

# Read twice: X-Cache: MISS, then X-Cache: HIT
curl -i http://localhost:8000/api/tasks
curl -i http://localhost:8000/api/tasks

# Look inside Redis: the saved JSON and the seconds it has left
docker exec cache-redis redis-cli GET tasks:all
docker exec cache-redis redis-cli TTL tasks:all

# Update (200), then read: MISS again, with the new title
curl -X PUT http://localhost:8000/api/tasks/<id> -H "Content-Type: application/json" -d '{"title":"Buy oat milk","completed":true}'
curl -i http://localhost:8000/api/tasks

# Stop Redis: the API still answers, with X-Cache: BYPASS
docker stop cache-redis
curl -i http://localhost:8000/api/tasks
docker start cache-redis

# Delete (204)
curl -i -X DELETE http://localhost:8000/api/tasks/<id>`,
        },
      ],
      tip: "On Windows, run these in Git Bash: PowerShell handles the quotes in the JSON differently.",
    },
    {
      title: "Frontend: page files and API URL",
      description: "Start from the Vite template. Delete src/App.css and src/assets, then replace these files.",
      files: [
        { file: "frontend/.env", language: "ini", code: FRONTEND_ENV },
        { file: "frontend/index.html", language: "html", code: indexHtmlSrc },
        { file: "frontend/src/main.tsx", language: "tsx", code: mainSrc },
        { file: "frontend/src/index.css", language: "css", code: indexCssSrc },
        { file: "frontend/src/App.tsx", language: "tsx", code: reactAppSrc },
      ],
    },
    {
      title: "Frontend: types and API client",
      description:
        "getAll() returns the tasks and also how the read went: the X-Cache header and the time in milliseconds. " +
        "cache: \"no-store\" turns off the browser's own cache for this request, so you only see what Redis does.",
      files: [
        { file: "frontend/src/types/task.ts", language: "ts", code: taskTypeSrc },
        { file: "frontend/src/services/taskApi.ts", language: "ts", code: taskApiSrc },
      ],
    },
    {
      title: "Frontend: the useTasks hook",
      description:
        "loadTasks() runs when the app starts and when you click Reload. After a create, update or delete, readInfo becomes null, because the last read is out of date.",
      files: [{ file: "frontend/src/hooks/useTasks.ts", language: "ts", code: useTasksSrc }],
    },
    {
      title: "Frontend: button, form and list",
      description: "Three small components. TaskForm is used for both adding and editing.",
      files: [
        { file: "frontend/src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "frontend/src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "frontend/src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "frontend/src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
        { file: "frontend/src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "frontend/src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "Frontend: show the cache status",
      description: "CacheStatusBar turns HIT, MISS and BYPASS into a clear message. TaskApp puts everything on the page.",
      files: [
        { file: "frontend/src/components/CacheStatusBar/CacheStatusBar.tsx", language: "tsx", code: statusBarSrc },
        { file: "frontend/src/components/CacheStatusBar/CacheStatusBar.module.css", language: "css", code: statusBarCssSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "Run both apps and test the cache",
      description:
        "Keep the backend running, start the frontend in a second terminal and open http://localhost:5173. " +
        "Click Reload twice to see a HIT. Add a task, click Reload to see a MISS, and click it once more for a HIT.",
      command: "cd frontend\nnpm run dev",
      tip: "With only a few tasks on your own computer, HIT and MISS can take almost the same time. The cache helps more with slow queries, a lot of data or many users. In development, React StrictMode loads the list twice, so the first thing you see may already be a HIT.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app is the Task Manager below, with one addition: a bar under the form that shows HIT, MISS or BYPASS, the time, and a Reload button. " +
      "Use the skill (with Claude Code or GitHub Copilot) to build the full project in your own folder.",
    screenshots: [
      {
        src: listScreenshot,
        alt: "Task Manager with four tasks, one marked as done",
        caption: "The task list. Your version also has the cache status bar under the form.",
      },
      {
        src: editScreenshot,
        alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
        caption: "Saving an edit updates MongoDB and deletes the old copies from Redis.",
      },
    ],
    skill: {
      name: "redis-caching-nodejs",
      description:
        "Asks for your MongoDB and Redis URLs (it installs neither), then builds the Express API with Redis caching and the React frontend, and tests hits, misses and the fallback.",
      content: skillSrc,
    },
    nextSteps: [
      "Change CACHE_TTL_SECONDS to 10 and watch the HIT turn into a MISS.",
      "Add GET /api/tasks?completed=true. Which key would you use, and which writes must clear it?",
      "Count hits and misses with the Redis INCR command and show the hit rate at GET /api/stats.",
      "Use Redis for something else: limit each visitor to 100 requests per minute with INCR and EXPIRE.",
    ],
  },
};

export default nodejsRedisCachingLesson;

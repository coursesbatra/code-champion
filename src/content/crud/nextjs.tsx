import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/nextjs.svg";

// The UI is the same as the React-only lesson, so its screenshots show this app too.
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import errorScreenshot from "../../assets/screenshots/crud/react/error.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-nextjs-only/SKILL.md?raw";

// The walkthrough shows the exact code of the finished project in demos/crud/nextjs.
import taskTypeSrc from "../../demos/crud/nextjs/src/types/task.ts?raw";
import taskStorageSrc from "../../demos/crud/nextjs/src/services/taskStorage.ts?raw";
import taskStoreSrc from "../../demos/crud/nextjs/src/services/taskStore.ts?raw";
import useTasksSrc from "../../demos/crud/nextjs/src/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/crud/nextjs/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/crud/nextjs/src/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/crud/nextjs/src/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/crud/nextjs/src/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/crud/nextjs/src/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/crud/nextjs/src/components/TaskList/TaskList.module.css?raw";
import taskAppSrc from "../../demos/crud/nextjs/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud/nextjs/src/components/TaskApp/TaskApp.module.css?raw";
import layoutSrc from "../../demos/crud/nextjs/src/app/layout.tsx?raw";
import pageSrc from "../../demos/crud/nextjs/src/app/page.tsx?raw";
import globalsCssSrc from "../../demos/crud/nextjs/src/app/globals.css?raw";

/** What goes wrong if you copy the React hook as it is: shown, then fixed, in the walkthrough. */
const HYDRATION_PROBLEM = `// ❌ Works in Vite, breaks in Next.js
const [tasks, setTasks] = useState<Task[]>(loadTasks);

// On the server:  localStorage doesn't exist → loadTasks() returns []   → HTML says "No tasks yet"
// In the browser: localStorage has 3 tasks    → loadTasks() returns [3] → React expects a list
// React: "Hydration failed because the server rendered HTML didn't match the client."`;

export const nextjsCrudLesson: Lesson = {
  title: "CRUD Task Manager in Next.js",
  subtitle: "Your first Next.js app: the same Task Manager, frontend only, data saved in the browser.",

  // 1. What is it?
  whatIs: {
    summary:
      "CRUD stands for Create, Read, Update and Delete: the four things almost every app does with data. " +
      "Next.js is a framework on top of React: you write the same components, and Next.js adds folder-based routing and " +
      "renders your pages on the server first. In this lesson there is no backend yet: tasks are saved in the browser's " +
      "localStorage, exactly like the React lesson. You'll see what stays the same, and the one thing that changes " +
      "when your page is rendered on a server that has no localStorage.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
      alt: "Next.js logo",
      caption: "Next.js: the React framework",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD Task Manager in Next.js: User, then Next.js server, then TaskApp, then localStorage. Below: the steps for first load, create, update, delete.",
    },
    terms: [
      { term: "Create / Read / Update / Delete", meaning: "Add a task, show the list, edit or tick a task, remove a task." },
      { term: "App Router", meaning: "Next.js routing by folders: src/app/page.tsx is the page at \"/\"." },
      { term: "Server Component", meaning: "The default kind of component in Next.js. It runs on the server and sends HTML." },
      { term: "Client Component", meaning: "A component whose file starts with \"use client\". It also runs in the browser, so it can use state and clicks." },
      { term: "Hydration", meaning: "The browser takes the server's HTML and attaches React to it. Both must render the same thing first." },
      { term: "useSyncExternalStore", meaning: "A React hook to read data that lives outside React (here: localStorage), with a separate value for the server." },
      { term: "localStorage", meaning: "A small storage box in the browser that survives a page refresh. It does not exist on the server." },
    ],
    problemStatement:
      "You keep forgetting your daily tasks. Build a Task Manager in Next.js where you can add tasks, see them in a list, " +
      "edit or tick them off, and delete them. Your tasks must still be there after a refresh, and the page must not " +
      "show any hydration errors.",
    goals: [
      "Create a Next.js project with the App Router and TypeScript",
      "Understand Server vs. Client Components and where \"use client\" goes",
      "Reuse React components from the React lesson without changes",
      "Read localStorage safely during server rendering with useSyncExternalStore",
      "Validate user input and show friendly errors",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The React-only CRUD lesson (recommended)",
      why: "Button, TaskForm and TaskList are copied from it unchanged, so this lesson can focus on what Next.js adds.",
    },
    {
      name: "HTML, CSS and TypeScript basics",
      why: "You'll read typed components, props and imports.",
    },
    {
      name: "Node.js 20.9+ (22 LTS recommended)",
      why: "Runs create-next-app and the Next.js dev server.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "VS Code",
      why: "Code editor. TypeScript support is built in.",
      link: "https://code.visualstudio.com",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "The server sends the page with \"Loading tasks…\" (it can't see localStorage). In the browser, TaskApp reads the store, " +
      "and from then on every click goes through useTasks → taskStore → localStorage.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "server", label: "Next.js server", icon: "🖥️" },
      { id: "app", label: "TaskApp (client)", icon: "⚛️" },
      { id: "hook", label: "useTasks", icon: "🪝" },
      { id: "store", label: "taskStore", icon: "🗃️" },
      { id: "ls", label: "localStorage", icon: "🌐" },
    ],
    flows: [
      {
        name: "Read",
        steps: [
          { from: "user", to: "server", label: "User opens http://localhost:3000." },
          { from: "server", to: "app", label: "page.tsx renders <TaskApp />. On the server, getServerSnapshot() returns null." },
          { from: "server", to: "user", label: "The HTML says \"Loading tasks…\"." },
          { from: "app", to: "store", label: "In the browser, React hydrates, then asks getSnapshot()." },
          { from: "store", to: "ls", label: "loadTasks() → localStorage.getItem(\"crud-tasks\") (only the first time)." },
          { from: "app", to: "user", label: "The list replaces \"Loading tasks…\"." },
        ],
      },
      {
        name: "Create",
        steps: [
          { from: "user", to: "app", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "app", to: "hook", label: "TaskForm validates, then TaskApp calls createTask({ title, completed: false })." },
          { from: "hook", to: "store", label: "taskStore.setTasks([...tasks, newTask])." },
          { from: "store", to: "ls", label: "saveTasks(): localStorage.setItem(\"crud-tasks\", json)." },
          { from: "store", to: "app", label: "setTasks notifies the subscribers → React re-renders." },
          { from: "app", to: "user", label: "The new task appears." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "app", label: "User ticks a checkbox (or edits and clicks Save)." },
          { from: "app", to: "hook", label: "updateTask(id, { title, completed })." },
          { from: "hook", to: "store", label: "setTasks(tasks.map(...)) with the changed task." },
          { from: "store", to: "ls", label: "The new list is saved." },
          { from: "app", to: "user", label: "The title is crossed out (or renamed)." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "app", label: "User clicks Delete." },
          { from: "app", to: "hook", label: "deleteTask(id)." },
          { from: "hook", to: "store", label: "setTasks(tasks.filter(...))." },
          { from: "store", to: "ls", label: "The new list is saved." },
          { from: "app", to: "user", label: "The task disappears." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "The same layers as the React lesson, with one extra step: a Next.js page (server) that places the client app, " +
      "and a small store between the hook and localStorage so the server and the browser agree on the first render.",
    layers: [
      {
        name: "Next.js page (server)",
        description: "Folder-based routing. Renders the HTML shell; no data work on the server in this lesson.",
        items: ["app/layout.tsx", "app/page.tsx"],
      },
      {
        name: "UI: Client Components",
        description: "Show data and report clicks. TaskApp is the \"use client\" boundary.",
        items: ["TaskApp", "TaskForm", "TaskList", "Button"],
      },
      {
        name: "Logic: useTasks",
        description: "createTask, updateTask, deleteTask, plus tasks and loading for the UI.",
        items: ["hooks/useTasks.ts"],
      },
      {
        name: "State: taskStore",
        description: "Holds the list outside React. Server snapshot = null, browser snapshot = saved tasks.",
        items: ["subscribe", "getSnapshot", "getServerSnapshot", "setTasks"],
      },
      {
        name: "Data: taskStorage → localStorage",
        description: "The only code that knows where data is stored.",
        items: ["loadTasks()", "saveTasks()", "localStorage (key: \"crud-tasks\")"],
      },
    ],
    scenarios: [
      {
        title: "Add a task",
        given: "The list is empty.",
        steps: ["Type \"Buy milk\"", "Click Add task"],
        result: "The task appears and the counter shows \"0 of 1 done\".",
      },
      {
        title: "Empty title",
        given: "Any state.",
        steps: ["Leave the input empty (or only spaces)", "Click Add task"],
        result: "\"Title is required.\" appears; nothing is added.",
      },
      {
        title: "Edit a task",
        given: "\"Buy milk\" exists.",
        steps: ["Click Edit", "Change the title to \"Buy oat milk\"", "Click Save"],
        result: "The title changes. Cancel would close the form without changes.",
      },
      {
        title: "Tick a task",
        given: "\"Buy milk\" exists.",
        steps: ["Tick its checkbox"],
        result: "The title is crossed out; the counter shows \"1 of 1 done\".",
      },
      {
        title: "Refresh the page",
        given: "You added tasks.",
        steps: ["Press F5"],
        result: "\"Loading tasks…\" flashes, then all tasks are back, and the console shows no hydration warning.",
      },
      {
        title: "Look at the server's HTML",
        given: "You added tasks.",
        steps: ["Right-click → View page source"],
        result: "The source says \"Loading tasks…\", not your tasks: the server never sees localStorage. (The full-stack lesson fixes this.)",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The class diagram shows every module with its props, state and functions, from the page on the left to localStorage on the right. " +
      "The sequence diagrams show the order of calls, including what happens on the server versus in the browser.",
    classDiagram: {
      classes: [
        {
          id: "page",
          name: "HomePage (page.tsx)",
          stereotype: "server component",
          attributes: [],
          methods: ["+ default HomePage(): <main><TaskApp /></main>"],
          col: 0,
          row: 0,
        },
        {
          id: "form",
          name: "TaskForm",
          stereotype: "component",
          attributes: ["+ initialTitle?: string", "+ submitLabel: string", "- title: string", "- error: string"],
          methods: ["+ onSubmit(title): void", "+ onCancel?(): void", "- handleSubmit(event): void"],
          col: 0,
          row: 1,
        },
        {
          id: "list",
          name: "TaskList",
          stereotype: "component",
          attributes: ["+ tasks: Task[]", "+ editingId: string | null"],
          methods: ["+ onEdit(id)", "+ onCancelEdit()", "+ onSave(task, title)", "+ onToggle(task)", "+ onDelete(id)"],
          col: 0,
          row: 2,
        },
        {
          id: "app",
          name: "TaskApp",
          stereotype: "client component",
          attributes: ["- editingId: string | null"],
          methods: ["renders TaskForm + TaskList", "shows \"Loading tasks…\" while loading"],
          col: 1,
          row: 0,
        },
        {
          id: "hook",
          name: "useTasks",
          stereotype: "hook",
          attributes: ["+ tasks: Task[]", "+ loading: boolean"],
          methods: ["+ createTask(input: TaskInput)", "+ updateTask(id, input)", "+ deleteTask(id)"],
          col: 1,
          row: 1,
        },
        {
          id: "task",
          name: "Task",
          stereotype: "interface",
          attributes: ["+ id: string", "+ title: string", "+ completed: boolean", "+ createdAt: string"],
          methods: [],
          col: 1,
          row: 2,
        },
        {
          id: "store",
          name: "taskStore",
          stereotype: "external store",
          attributes: ["- tasks: Task[] | null", "- listeners: Set<Listener>"],
          methods: [
            "+ subscribe(listener): () => void",
            "+ getSnapshot(): Task[]",
            "+ getServerSnapshot(): null",
            "+ setTasks(next: Task[]): void",
          ],
          col: 2,
          row: 1,
        },
        {
          id: "storage",
          name: "taskStorage",
          stereotype: "service",
          attributes: ["- STORAGE_KEY = \"crud-tasks\""],
          methods: ["+ loadTasks(): Task[]", "+ saveTasks(tasks): void"],
          col: 3,
          row: 1,
        },
        {
          id: "ls",
          name: "localStorage",
          stereotype: "browser API",
          attributes: [],
          methods: ["+ getItem(key): string | null", "+ setItem(key, value): void"],
          col: 3,
          row: 2,
        },
      ],
      relations: [
        { from: "page", to: "app", kind: "uses", label: "renders" },
        { from: "app", to: "form", kind: "uses", label: "props" },
        { from: "app", to: "list", kind: "uses", label: "props" },
        { from: "list", to: "form", kind: "uses", label: "edit mode" },
        { from: "app", to: "hook", kind: "uses", label: "calls" },
        { from: "hook", to: "store", kind: "uses", label: "useSyncExternalStore" },
        { from: "store", to: "task", kind: "has", label: "Task[]" },
        { from: "store", to: "storage", kind: "uses", label: "load / save" },
        { from: "storage", to: "ls", kind: "uses", label: "JSON" },
      ],
    },
    sequences: [
      {
        name: "Open the app (server, then browser)",
        participants: [
          { id: "server", label: "Next.js server" },
          { id: "browser", label: "Browser" },
          { id: "app", label: "TaskApp / useTasks" },
          { id: "store", label: "taskStore" },
          { id: "ls", label: "localStorage" },
        ],
        messages: [
          { from: "server", to: "app", label: "render <TaskApp />" },
          { from: "app", to: "store", label: "getServerSnapshot()" },
          { from: "store", to: "app", label: "null → loading = true", reply: true },
          { from: "server", to: "browser", label: "HTML: \"Loading tasks…\"", reply: true },
          { from: "browser", to: "app", label: "hydrate (same first render: null)" },
          { from: "app", to: "store", label: "getSnapshot()" },
          { from: "store", to: "ls", label: "loadTasks() → getItem(\"crud-tasks\")" },
          { from: "ls", to: "store", label: "JSON text | null", reply: true },
          { from: "store", to: "app", label: "Task[] → re-render with the list", reply: true },
        ],
      },
      {
        name: "Add a task (Create)",
        participants: [
          { id: "user", label: "User" },
          { id: "form", label: "TaskForm" },
          { id: "app", label: "TaskApp" },
          { id: "hook", label: "useTasks" },
          { id: "store", label: "taskStore" },
          { id: "storage", label: "taskStorage" },
        ],
        messages: [
          { from: "user", to: "form", label: "types \"Buy milk\", clicks Add task" },
          { from: "form", to: "form", label: "handleSubmit(): trim + validate" },
          { from: "form", to: "app", label: "onSubmit(\"Buy milk\")" },
          { from: "app", to: "hook", label: "createTask({ title, completed: false })" },
          { from: "hook", to: "store", label: "setTasks([...getSnapshot(), task])" },
          { from: "store", to: "storage", label: "saveTasks(next)" },
          { from: "store", to: "app", label: "notify listeners → re-render", reply: true },
          { from: "app", to: "user", label: "the task appears", reply: true },
        ],
      },
      {
        name: "Delete a task",
        participants: [
          { id: "user", label: "User" },
          { id: "list", label: "TaskList" },
          { id: "hook", label: "useTasks" },
          { id: "store", label: "taskStore" },
          { id: "storage", label: "taskStorage" },
        ],
        messages: [
          { from: "user", to: "list", label: "clicks Delete" },
          { from: "list", to: "hook", label: "onDelete(id) → deleteTask(id)" },
          { from: "hook", to: "store", label: "setTasks(tasks.filter(...))" },
          { from: "store", to: "storage", label: "saveTasks(next)" },
          { from: "store", to: "list", label: "re-render without the task", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Same first render on server and browser", how: "getServerSnapshot returns null, so both render \"Loading tasks…\" first; only then does the browser read localStorage. No hydration mismatch." },
      { principle: "Smallest client boundary", how: "Only TaskApp has \"use client\". page.tsx and layout.tsx stay Server Components; components imported by TaskApp become client code automatically." },
      { principle: "Single responsibility", how: "TaskForm handles input, TaskList displays, useTasks has the CRUD logic, taskStore holds the list, taskStorage talks to localStorage." },
      { principle: "Stable snapshots", how: "getSnapshot returns the same cached array until setTasks replaces it, so React only re-renders when the list really changed." },
      { principle: "Immutability", how: "Every change builds a new array ([...tasks], map, filter); nothing is mutated in place." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "20.9+ (22 LTS recommended)", why: "Runs create-next-app and the dev server", link: "https://nodejs.org" },
      { name: "create-next-app", version: "latest (via npx)", why: "Creates the Next.js project", link: "https://nextjs.org/docs/app/api-reference/cli/create-next-app" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
    ],
    dependencies: [
      { name: "next, react, react-dom", kind: "dependency", why: "Next.js and React. Installed by create-next-app." },
      { name: "typescript, @types/react, @types/node", kind: "devDependency", why: "Type checking. Installed by create-next-app." },
      { name: "eslint, eslint-config-next", kind: "devDependency", why: "Linting with Next.js and React Hooks rules. Installed by create-next-app." },
    ],
    commands: [
      {
        label: "Create the project (TypeScript, App Router, src/ folder, no Tailwind)",
        command:
          'npx create-next-app@latest crud-nextjs-only --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes',
      },
      { label: "Go into the project folder", command: "cd crud-nextjs-only" },
      { label: "Start the dev server", command: "npm run dev" },
    ],
    note: "Open http://localhost:3000. If create-next-app asks extra questions, the default answers are fine. No extra packages are needed.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "Same files as the React lesson, plus the Next.js app/ folder and one new file, taskStore.ts. " +
        "In the App Router, folders are URLs: src/app/page.tsx is the page at \"/\".",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-nextjs-only/src/
├── app/
│   ├── layout.tsx             # HTML shell (from the template, simplified)
│   ├── page.tsx               # "/": places <TaskApp />
│   └── globals.css            # page background only
├── types/task.ts              # same as React
├── services/
│   ├── taskStorage.ts         # same as React: the only code touching localStorage
│   └── taskStore.ts           # NEW: makes localStorage safe for server rendering
├── hooks/useTasks.ts          # changed: reads taskStore
└── components/
    ├── Button/  TaskForm/  TaskList/   # same as React
    └── TaskApp/               # + "use client" and "Loading tasks…"`,
        },
      ],
      tip: "Delete src/app/page.module.css and the SVG files in public/ from the template: we don't use them.",
    },
    {
      title: "The Task type and taskStorage (unchanged)",
      description: "Copy both from the React lesson. taskStorage is still the only code that knows about localStorage.",
      files: [
        { file: "src/types/task.ts", language: "ts", code: taskTypeSrc },
        { file: "src/services/taskStorage.ts", language: "ts", code: taskStorageSrc },
      ],
    },
    {
      title: "The problem: the server has no localStorage",
      description:
        "Next.js renders TaskApp on the server first and sends HTML; then the browser hydrates it. Both first renders must match. " +
        "The React lesson's hook reads localStorage while rendering, so the server and the browser disagree.",
      files: [{ file: "Why the React hook can't be copied", language: "tsx", code: HYDRATION_PROBLEM }],
      tip: "If you ever see \"Hydration failed\" in the console, look for code that reads the browser (localStorage, window, Date.now) during render.",
    },
    {
      title: "The fix: taskStore + useSyncExternalStore",
      description:
        "taskStore keeps the list outside React. getServerSnapshot returns null (\"not loaded yet\") for the server and the first browser render; " +
        "getSnapshot reads localStorage once and caches it. setTasks saves the new list and tells React to re-render.",
      files: [{ file: "src/services/taskStore.ts", language: "ts", code: taskStoreSrc }],
      tip: "getSnapshot must return the same array until something changes. That's why it caches tasks instead of calling loadTasks() every time.",
    },
    {
      title: "useTasks: the same CRUD functions",
      description:
        "useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) gives us the list. createTask, updateTask and deleteTask " +
        "build a new array and hand it to taskStore.setTasks. loading is true until the browser has read storage.",
      files: [{ file: "src/hooks/useTasks.ts", language: "ts", code: useTasksSrc }],
    },
    {
      title: "Button, TaskForm and TaskList (unchanged)",
      description:
        "Copy them from the React lesson. They have no \"use client\" line: TaskApp imports them, so they run in the browser too.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
        { file: "src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "TaskApp: the client boundary",
      description:
        "\"use client\" on the first line tells Next.js: from here down, this code also runs in the browser. " +
        "TaskApp shows \"Loading tasks…\" until the store is read, then the list.",
      files: [
        { file: "src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "The layout and the page",
      description:
        "Replace the template's files. layout.tsx is the HTML shell for every page. page.tsx is a Server Component that only places TaskApp.",
      files: [
        { file: "src/app/layout.tsx", language: "tsx", code: layoutSrc },
        { file: "src/app/page.tsx", language: "tsx", code: pageSrc },
        { file: "src/app/globals.css", language: "css", code: globalsCssSrc },
      ],
    },
    {
      title: "Run it and test every scenario",
      description:
        "Open http://localhost:3000 and go through the HLD scenarios: add, empty title, edit, tick, delete, refresh. " +
        "Keep the DevTools console open: there should be no hydration warning. Then check that a production build passes.",
      command: "npm run dev\n\n# when you're done:\nnpm run build",
      tip: "DevTools (F12) → Application → Local Storage shows the \"crud-tasks\" key changing as you click.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React version (screenshots below). Use the skill below (with Claude Code or GitHub Copilot) to build it in your own folder. " +
      "When you're ready, the full-stack Next.js lesson moves the tasks into PostgreSQL with route handlers.",
    screenshots: [
      { src: listScreenshot, alt: "Task Manager with four tasks, one marked as done", caption: "Tasks loaded from localStorage." },
      { src: editScreenshot, alt: "Task Manager with one task in edit mode showing Save and Cancel buttons", caption: "Editing a task inline." },
      { src: errorScreenshot, alt: "Task Manager showing the error Title is required under the input", caption: "Validation: an empty title is not added." },
    ],
    skill: {
      name: "crud-nextjs-only",
      description:
        "Sets up a new Next.js project and builds this Task Manager with a hydration-safe localStorage store, following the lesson's design, then checks every scenario.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a filter (All / Active / Done) as a second page: src/app/done/page.tsx becomes /done.",
      "Sync tabs: in subscribe, also listen to window's \"storage\" event so a second tab updates by itself.",
      "Add a \"Clear completed\" button that removes all done tasks.",
      "Next lesson: Next.js full stack, with route handlers and PostgreSQL.",
    ],
  },
};

export default nextjsCrudLesson;

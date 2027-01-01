import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/react.svg";
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import errorScreenshot from "../../assets/screenshots/crud/react/error.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-react-only/SKILL.md?raw";

// The walkthrough shows the exact code of the finished project in demos/crud/react.
import taskTypeSrc from "../../demos/crud/react/types/task.ts?raw";
import taskStorageSrc from "../../demos/crud/react/services/taskStorage.ts?raw";
import useTasksSrc from "../../demos/crud/react/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/crud/react/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/crud/react/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/crud/react/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/crud/react/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/crud/react/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/crud/react/components/TaskList/TaskList.module.css?raw";
import taskAppSrc from "../../demos/crud/react/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud/react/components/TaskApp/TaskApp.module.css?raw";
import appSrc from "../../demos/crud/react/App.tsx?raw";

export const reactCrudLesson: Lesson = {
  title: "CRUD Task Manager in React",
  subtitle: "Your first full CRUD app: frontend only, data saved in the browser.",

  // 1. What is it?
  whatIs: {
    summary:
      "CRUD stands for Create, Read, Update and Delete: the four things almost every app does with data. " +
      "Instagram creates posts, reads your feed, updates your bio and deletes comments. " +
      "In this lesson you build a Task Manager in React that does all four. There is no backend yet: " +
      "we save data in the browser's localStorage, so you can focus 100% on React first.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
      alt: "React logo",
      caption: "React: a JavaScript library for building user interfaces",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD Task Manager in React: User, then Components, then useTasks, then localStorage. Below: the steps for create, read, update, delete.",
    },
    terms: [
      { term: "Create", meaning: "Add a new task (the \"Add task\" button)." },
      { term: "Read", meaning: "Show the list of tasks on the screen." },
      { term: "Update", meaning: "Edit a task's title or mark it as done." },
      { term: "Delete", meaning: "Remove a task forever." },
      { term: "State", meaning: "Data React remembers. When it changes, the screen updates." },
      { term: "localStorage", meaning: "A small storage box in the browser that survives page refresh." },
    ],
    problemStatement:
      "You keep forgetting your daily tasks. Build a simple Task Manager where you can add tasks, " +
      "see them in a list, edit or tick them off, and delete them. Your tasks must still be there " +
      "after you refresh the page.",
    goals: [
      "Set up a professional React + TypeScript project with Vite",
      "Organise code into types, services, hooks and components",
      "Use useState and useEffect to manage and save data",
      "Validate user input and show friendly errors",
      "Understand the code well enough to connect a real backend later",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "Node.js 20 or newer",
      why: "Runs the React development server and installs packages.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "npm",
      why: "Installs packages. It comes with Node.js.",
      check: "npm -v",
    },
    {
      name: "VS Code",
      why: "A free code editor with great React and TypeScript support.",
      link: "https://code.visualstudio.com",
    },
    {
      name: "HTML & CSS basics",
      why: "React components return HTML-like code (JSX) and use CSS for styling.",
    },
    {
      name: "JavaScript basics",
      why: "You'll use arrow functions, arrays (map, filter) and the spread operator (...).",
    },
    {
      name: "React basics (helpful, not required)",
      why: "Components, props and useState. Each one is explained when we use it.",
      link: "https://react.dev/learn",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Press play and watch how data moves for each operation. The flow is always the same: " +
      "the user acts → the UI calls a function → state changes → it's saved → React re-renders the screen.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "form", label: "TaskForm", icon: "📝" },
      { id: "list", label: "TaskList", icon: "📋" },
      { id: "hook", label: "useTasks (state)", icon: "🧠" },
      { id: "storage", label: "localStorage", icon: "💾" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "user", to: "form", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "form", to: "hook", label: "TaskForm checks the title isn't empty, then calls createTask()." },
          { from: "hook", to: "storage", label: "State gets the new task; useEffect saves the list to localStorage." },
          { from: "hook", to: "list", label: "State changed, so React re-renders TaskList with the new task." },
          { from: "list", to: "user", label: "User sees \"Buy milk\" in the list." },
        ],
      },
      {
        name: "Read",
        steps: [
          { from: "user", to: "hook", label: "User opens or refreshes the page; useTasks starts." },
          { from: "storage", to: "hook", label: "useState(loadTasks) reads the saved tasks from localStorage." },
          { from: "hook", to: "list", label: "useTasks passes the tasks to TaskList as props." },
          { from: "list", to: "user", label: "TaskList shows every task on screen." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "list", label: "User clicks Edit, changes the title, and clicks Save." },
          { from: "list", to: "hook", label: "TaskList calls updateTask(id, { title, completed })." },
          { from: "hook", to: "storage", label: "State replaces that one task; the new list is saved." },
          { from: "hook", to: "list", label: "React re-renders TaskList with the new title." },
          { from: "list", to: "user", label: "User sees the updated task." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "list", label: "User clicks Delete on a task." },
          { from: "list", to: "hook", label: "TaskList calls deleteTask(id)." },
          { from: "hook", to: "storage", label: "filter() removes the task; the smaller list is saved." },
          { from: "hook", to: "list", label: "React re-renders TaskList without that task." },
          { from: "list", to: "user", label: "The task is gone from the screen." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "HLD (High-Level Design) is the big picture: which parts the app has and how they talk to each other. " +
      "Each layer has one job. Later, we swap only the bottom layer (localStorage) for a real backend API.",
    layers: [
      {
        name: "UI layer (components)",
        description: "What the user sees and clicks. No data logic here.",
        items: ["TaskApp.tsx", "TaskForm.tsx", "TaskList.tsx"],
      },
      {
        name: "Logic layer (custom hook)",
        description: "Holds the state and the CRUD functions.",
        items: ["useTasks.ts: createTask · updateTask · deleteTask"],
      },
      {
        name: "Data layer (service)",
        description: "The only code that knows where data is stored.",
        items: ["taskStorage.ts: loadTasks · saveTasks"],
      },
      {
        name: "Storage",
        description: "Where data lives: the browser's localStorage.",
        items: ["Browser localStorage (key: \"crud-tasks\")"],
      },
    ],
    scenarios: [
      {
        title: "Add a task",
        given: "The list is empty.",
        steps: ["Type \"Finish homework\"", "Click Add task"],
        result: "The task appears with an empty checkbox, and the counter shows \"0 of 1 done\".",
      },
      {
        title: "Try to add an empty task",
        given: "The input is empty or only spaces.",
        steps: ["Click Add task"],
        result: "Nothing is added. A red message says \"Title is required.\"",
      },
      {
        title: "Mark a task done",
        given: "A task \"Finish homework\" exists.",
        steps: ["Click its checkbox"],
        result: "The title is crossed out and the counter shows \"1 of 1 done\".",
      },
      {
        title: "Edit a task",
        given: "A task \"Finish homwork\" has a typo.",
        steps: ["Click Edit", "Fix the title", "Click Save"],
        result: "The list shows \"Finish homework\".",
      },
      {
        title: "Refresh the page",
        given: "You have 3 tasks.",
        steps: ["Press F5"],
        result: "All 3 tasks are still there, because they were loaded from localStorage.",
      },
      {
        title: "Delete a task",
        given: "You have 3 tasks.",
        steps: ["Click Delete on one task"],
        result: "2 tasks remain, even after a refresh.",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "HLD showed the big blocks. LLD (low-level design) opens them up: every component, hook and module with its " +
      "data and functions (class diagram), and the exact order of function calls for one user action (sequence diagram). " +
      "This is what a developer draws before writing code.",
    classDiagram: {
      classes: [
        {
          id: "form",
          name: "TaskForm",
          stereotype: "component",
          attributes: ["+ initialTitle?: string", "+ submitLabel: string", "- title: string  (state)", "- error: string  (state)"],
          methods: ["+ onSubmit(title: string): void", "+ onCancel?(): void", "- handleSubmit(event): void"],
          col: 0,
          row: 0,
        },
        {
          id: "list",
          name: "TaskList",
          stereotype: "component",
          attributes: ["+ tasks: Task[]", "+ editingId: string | null"],
          methods: [
            "+ onEdit(id: string): void",
            "+ onCancelEdit(): void",
            "+ onSave(task: Task, title: string): void",
            "+ onToggle(task: Task): void",
            "+ onDelete(id: string): void",
          ],
          col: 0,
          row: 1,
        },
        {
          id: "button",
          name: "Button",
          stereotype: "component",
          attributes: ["+ variant?: primary | secondary | danger"],
          methods: [],
          col: 0,
          row: 2,
        },
        {
          id: "app",
          name: "TaskApp",
          stereotype: "component",
          attributes: ["- editingId: string | null  (state)", "- doneCount: number"],
          methods: ["+ render(): JSX.Element"],
          col: 1,
          row: 0,
        },
        {
          id: "hook",
          name: "useTasks",
          stereotype: "hook",
          attributes: ["- tasks: Task[]  (state)"],
          methods: ["+ createTask(input: TaskInput): void", "+ updateTask(id: string, input: TaskInput): void", "+ deleteTask(id: string): void"],
          col: 2,
          row: 0,
        },
        {
          id: "task",
          name: "Task",
          stereotype: "interface",
          attributes: ["+ id: string", "+ title: string", "+ completed: boolean", "+ createdAt: string"],
          methods: [],
          col: 2,
          row: 1,
        },
        {
          id: "input",
          name: "TaskInput",
          stereotype: "type",
          attributes: ["+ title: string", "+ completed: boolean"],
          methods: [],
          col: 2,
          row: 2,
        },
        {
          id: "storage",
          name: "taskStorage",
          stereotype: "module",
          attributes: ["- STORAGE_KEY = \"crud-tasks\""],
          methods: ["+ loadTasks(): Task[]", "+ saveTasks(tasks: Task[]): void"],
          col: 3,
          row: 0,
        },
        {
          id: "ls",
          name: "localStorage",
          stereotype: "browser API",
          attributes: [],
          methods: ["+ getItem(key): string | null", "+ setItem(key, value): void"],
          col: 3,
          row: 1,
        },
      ],
      relations: [
        { from: "app", to: "form", kind: "uses", label: "renders" },
        { from: "app", to: "list", kind: "uses", label: "renders" },
        { from: "list", to: "form", kind: "uses", label: "edit mode" },
        { from: "list", to: "button", kind: "uses", label: "renders" },
        { from: "app", to: "hook", kind: "uses", label: "calls" },
        { from: "hook", to: "task", kind: "has", label: "Task[]" },
        { from: "input", to: "task", kind: "uses", label: "Pick<Task>" },
        { from: "hook", to: "storage", kind: "uses", label: "load / save" },
        { from: "storage", to: "ls", kind: "uses", label: "JSON" },
      ],
    },
    sequences: [
      {
        name: "Open the app (Read)",
        participants: [
          { id: "user", label: "User" },
          { id: "app", label: "TaskApp" },
          { id: "hook", label: "useTasks" },
          { id: "storage", label: "taskStorage" },
          { id: "ls", label: "localStorage" },
        ],
        messages: [
          { from: "user", to: "app", label: "opens the page" },
          { from: "app", to: "hook", label: "useTasks()" },
          { from: "hook", to: "storage", label: "loadTasks()" },
          { from: "storage", to: "ls", label: "getItem(\"crud-tasks\")" },
          { from: "ls", to: "storage", label: "JSON text | null", reply: true },
          { from: "storage", to: "hook", label: "Task[] ([] if broken)", reply: true },
          { from: "hook", to: "app", label: "{ tasks, createTask, … }", reply: true },
          { from: "app", to: "user", label: "renders TaskForm + TaskList", reply: true },
        ],
      },
      {
        name: "Add a task (Create)",
        participants: [
          { id: "user", label: "User" },
          { id: "form", label: "TaskForm" },
          { id: "app", label: "TaskApp" },
          { id: "hook", label: "useTasks" },
          { id: "storage", label: "taskStorage" },
          { id: "ls", label: "localStorage" },
        ],
        messages: [
          { from: "user", to: "form", label: "types \"Buy milk\", clicks Add" },
          { from: "form", to: "form", label: "handleSubmit(): trim + validate" },
          { from: "form", to: "app", label: "onSubmit(\"Buy milk\")" },
          { from: "app", to: "hook", label: "createTask({ title, completed: false })" },
          { from: "hook", to: "hook", label: "setTasks([...prev, newTask])" },
          { from: "hook", to: "storage", label: "useEffect → saveTasks(tasks)" },
          { from: "storage", to: "ls", label: "setItem(\"crud-tasks\", json)" },
          { from: "hook", to: "app", label: "new tasks → re-render", reply: true },
          { from: "app", to: "user", label: "the task appears in the list", reply: true },
        ],
      },
      {
        name: "Tick a task (Update)",
        participants: [
          { id: "user", label: "User" },
          { id: "list", label: "TaskList" },
          { id: "app", label: "TaskApp" },
          { id: "hook", label: "useTasks" },
          { id: "storage", label: "taskStorage" },
        ],
        messages: [
          { from: "user", to: "list", label: "ticks the checkbox" },
          { from: "list", to: "app", label: "onToggle(task)" },
          { from: "app", to: "hook", label: "updateTask(id, { title, completed: !completed })" },
          { from: "hook", to: "hook", label: "setTasks(prev.map(...))" },
          { from: "hook", to: "storage", label: "useEffect → saveTasks(tasks)" },
          { from: "hook", to: "app", label: "new tasks → re-render", reply: true },
          { from: "app", to: "user", label: "title is crossed out", reply: true },
        ],
      },
      {
        name: "Delete a task",
        participants: [
          { id: "user", label: "User" },
          { id: "list", label: "TaskList" },
          { id: "app", label: "TaskApp" },
          { id: "hook", label: "useTasks" },
          { id: "storage", label: "taskStorage" },
        ],
        messages: [
          { from: "user", to: "list", label: "clicks Delete" },
          { from: "list", to: "app", label: "onDelete(id)" },
          { from: "app", to: "hook", label: "deleteTask(id)" },
          { from: "hook", to: "hook", label: "setTasks(prev.filter(...))" },
          { from: "hook", to: "storage", label: "useEffect → saveTasks(tasks)" },
          { from: "app", to: "user", label: "the task disappears", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Single responsibility", how: "TaskForm only handles input, TaskList only displays, useTasks only owns the data, taskStorage only talks to localStorage." },
      { principle: "Separation of concerns", how: "Components never touch localStorage. Swap taskStorage for an API and no component has to change." },
      { principle: "Lifting state up", how: "TaskApp owns editingId and passes it down, so only one task can be edited at a time." },
      { principle: "Immutability", how: "setTasks always gets a new array ([...prev], map, filter), so React sees the change and re-renders." },
      { principle: "Validate at the edge", how: "TaskForm checks the title before anything else runs, so useTasks only receives valid input." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "20+ (LTS)", why: "JavaScript runtime for the dev server", link: "https://nodejs.org" },
      { name: "npm", version: "10+", why: "Package manager (comes with Node.js)" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
      { name: "A modern browser", version: "Chrome / Edge / Firefox", why: "Run the app and use DevTools" },
    ],
    dependencies: [
      { name: "react", kind: "dependency", why: "The library for building components" },
      { name: "react-dom", kind: "dependency", why: "Renders React components in the browser" },
      { name: "vite", kind: "devDependency", why: "Fast development server and build tool" },
      { name: "@vitejs/plugin-react", kind: "devDependency", why: "Lets Vite understand JSX and React" },
      { name: "typescript", kind: "devDependency", why: "Adds types to catch mistakes early" },
      { name: "@types/react, @types/react-dom", kind: "devDependency", why: "Type definitions for React" },
    ],
    commands: [
      { label: "Create the project with the React + TypeScript template", command: "npm create vite@latest crud-react -- --template react-ts" },
      { label: "Go into the project folder", command: "cd crud-react" },
      { label: "Install the dependencies", command: "npm install" },
      { label: "Start the dev server", command: "npm run dev" },
    ],
    note:
      "Every dependency comes with the Vite template, so there's nothing extra to install. " +
      "Open http://localhost:5173 and you should see the Vite + React welcome page.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Open the project in VS Code",
      description: "Open the folder you just created. The terminal running npm run dev can stay open.",
      command: "code .",
      tip: "Keep the browser open next to VS Code. Vite updates the page every time you save a file.",
    },
    {
      title: "Clean up and create the folders",
      description:
        "Delete src/App.css and src/index.css (and the index.css import in src/main.tsx). " +
        "Then create the folders below. Every component gets its own folder with its own CSS Module, " +
        "so its styles can never clash with another component's styles.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `src/
├── types/
│   └── task.ts                    # What a Task looks like
├── services/
│   └── taskStorage.ts             # Read/write localStorage
├── hooks/
│   └── useTasks.ts                # State + CRUD functions
├── components/
│   ├── Button/
│   │   ├── Button.tsx             # Reusable button
│   │   └── Button.module.css
│   ├── TaskForm/
│   │   ├── TaskForm.tsx           # Create / edit form
│   │   └── TaskForm.module.css
│   ├── TaskList/
│   │   ├── TaskList.tsx           # Shows the tasks
│   │   └── TaskList.module.css
│   └── TaskApp/
│       ├── TaskApp.tsx            # Puts everything together
│       └── TaskApp.module.css
├── App.tsx
└── main.tsx`,
        },
      ],
      tip: "A file named *.module.css is a CSS Module: class names are private to the component that imports it. Vite supports this out of the box.",
    },
    {
      title: "Define the Task type",
      description:
        "Start with the data. A type tells TypeScript exactly what a task contains, so the editor catches typos for you.",
      files: [{ file: "src/types/task.ts", language: "ts", code: taskTypeSrc }],
    },
    {
      title: "Create the storage service (our \"fake backend\")",
      description:
        "This is the only file that touches localStorage. localStorage only stores text, so we turn the list " +
        "into JSON text to save it and parse it back to load it.",
      files: [{ file: "src/services/taskStorage.ts", language: "ts", code: taskStorageSrc }],
      tip: "When you add a real backend later, you only change this file to call the API.",
    },
    {
      title: "Write the CRUD logic in a custom hook",
      description:
        "useState holds the tasks and loads them from storage when the app starts. useEffect saves them every time they change. " +
        "Create uses spread to add a task, Update uses map to replace one, and Delete uses filter to remove one.",
      files: [{ file: "src/hooks/useTasks.ts", language: "ts", code: useTasksSrc }],
      tip: "Never change state directly (tasks.push). Always create a new array, so React knows to re-render.",
    },
    {
      title: "Build a reusable Button",
      description:
        "Instead of styling every button again, make one Button component with variants (primary, secondary, danger) " +
        "and use it everywhere. styles[variant] picks the matching class from the CSS Module.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
      ],
    },
    {
      title: "Build the form (Create + Update)",
      description:
        "One form is used for both adding and editing. It validates the title before calling onSubmit, " +
        "and event.preventDefault() stops the page from reloading.",
      files: [
        { file: "src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
      ],
    },
    {
      title: "Build the list (Read + Update + Delete)",
      description:
        "TaskList shows every task. The task being edited turns into a TaskForm. The key prop helps React track each item.",
      files: [
        { file: "src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "Connect everything in TaskApp",
      description:
        "TaskApp gets the CRUD functions from useTasks and passes them down as props. It also remembers which task is being edited.",
      files: [
        { file: "src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "Render it in App.tsx",
      description: "App only renders TaskApp. Keeping App small makes it easy to add pages later.",
      files: [{ file: "src/App.tsx", language: "tsx", code: appSrc }],
    },
    {
      title: "Test every scenario",
      description:
        "Go through each scenario from the HLD section: add, empty title, mark done, edit, refresh and delete. " +
        "Open DevTools (F12) → Application → Local Storage to see your tasks saved as JSON.",
      tip: "If something breaks, read the error in the browser console. It usually names the file and line.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "Here is what you will have when you finish: a working Task Manager. " +
      "Click the thumbnails to see each state, then use the skill below (with Claude Code or GitHub Copilot) to build the same app in your own project.",
    screenshots: [
      {
        src: listScreenshot,
        alt: "Task Manager with four tasks, one marked as done",
        caption: "Your task list: tick tasks as done, edit or delete them.",
      },
      {
        src: editScreenshot,
        alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
        caption: "Edit mode: the task turns into a form with Save and Cancel.",
      },
      {
        src: errorScreenshot,
        alt: "Task Manager showing the error message Title is required",
        caption: "Validation: an empty title shows \"Title is required.\"",
      },
    ],
    skill: {
      name: "crud-react-only",
      description:
        "Sets up a new React + TypeScript + Vite project and builds this Task Manager step by step, following the lesson's design, then checks every scenario.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a \"Clear completed\" button (hint: use filter).",
      "Show the created date under each task.",
      "Add filters: All / Active / Done.",
    ],
  },
};

export default reactCrudLesson;

import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/angular.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-angular-only/SKILL.md?raw";

// The walkthrough shows the exact code of the finished project in demos/crud/angular.
import taskModelSrc from "../../demos/crud/angular/src/app/models/task.ts?raw";
import taskStorageSrc from "../../demos/crud/angular/src/app/services/task-storage.ts?raw";
import taskStoreSrc from "../../demos/crud/angular/src/app/services/task-store.ts?raw";
import buttonSrc from "../../demos/crud/angular/src/app/components/button/button.ts?raw";
import buttonCssSrc from "../../demos/crud/angular/src/app/components/button/button.css?raw";
import taskFormSrc from "../../demos/crud/angular/src/app/components/task-form/task-form.ts?raw";
import taskFormHtmlSrc from "../../demos/crud/angular/src/app/components/task-form/task-form.html?raw";
import taskFormCssSrc from "../../demos/crud/angular/src/app/components/task-form/task-form.css?raw";
import taskListSrc from "../../demos/crud/angular/src/app/components/task-list/task-list.ts?raw";
import taskListHtmlSrc from "../../demos/crud/angular/src/app/components/task-list/task-list.html?raw";
import taskListCssSrc from "../../demos/crud/angular/src/app/components/task-list/task-list.css?raw";
import taskAppSrc from "../../demos/crud/angular/src/app/components/task-app/task-app.ts?raw";
import taskAppHtmlSrc from "../../demos/crud/angular/src/app/components/task-app/task-app.html?raw";
import taskAppCssSrc from "../../demos/crud/angular/src/app/components/task-app/task-app.css?raw";
import appSrc from "../../demos/crud/angular/src/app/app.ts?raw";
import stylesSrc from "../../demos/crud/angular/src/styles.css?raw";

export const angularCrudLesson: Lesson = {
  title: "CRUD Task Manager in Angular",
  subtitle: "Your first full CRUD app in Angular: frontend only, data saved in the browser.",

  // 1. What is it?
  whatIs: {
    summary:
      "CRUD stands for Create, Read, Update and Delete: the four things almost every app does with data. " +
      "In this lesson you build the same Task Manager as the React lesson, but with Angular: a complete framework " +
      "with components, services, dependency injection and signals built in. There is no backend yet: " +
      "tasks are saved in the browser's localStorage, so you can focus 100% on Angular.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angularjs/angularjs-original.svg",
      alt: "Angular logo",
      caption: "Angular: a framework for building structured web apps",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD Task Manager in Angular: User, then Components, then TaskStore, then localStorage. Below: the steps for create, read, update, delete.",
    },
    terms: [
      { term: "Create / Read / Update / Delete", meaning: "Add a task, show the list, edit or tick a task, remove a task." },
      { term: "Component", meaning: "A class + an HTML template + its own CSS. Angular builds the page from components." },
      { term: "Template", meaning: "The component's HTML, with Angular syntax like {{ value }}, [property], (event) and @if / @for." },
      { term: "Signal", meaning: "A value Angular watches: signal(), computed(). When it changes, the screen updates." },
      { term: "input() / output()", meaning: "How a parent sends data into a component, and how the component sends events back." },
      { term: "Service", meaning: "A class for logic shared by components (here: TaskStore and TaskStorage)." },
      { term: "Dependency injection", meaning: "inject(TaskStore) gives a component the one shared service instance." },
      { term: "localStorage", meaning: "A small storage box in the browser that survives page refresh." },
    ],
    problemStatement:
      "You keep forgetting your daily tasks. Build a simple Task Manager in Angular where you can add tasks, " +
      "see them in a list, edit or tick them off, and delete them. Your tasks must still be there after you refresh the page.",
    goals: [
      "Create a modern Angular project with the Angular CLI",
      "Split the app into standalone components, each with its own template and CSS",
      "Keep state in a service with signals, and share it with dependency injection",
      "Pass data down with input() and events up with output()",
      "Validate user input and show friendly errors",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "HTML, CSS and TypeScript basics",
      why: "Angular is written in TypeScript: classes, types and imports appear everywhere.",
    },
    {
      name: "Node.js 22 (LTS) or newer",
      why: "Runs the Angular CLI and the dev server.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "Angular CLI",
      why: "Creates the project and runs it. We use it through npx, so no global install is needed.",
      check: "npx @angular/cli@latest version",
      link: "https://angular.dev/tools/cli",
    },
    {
      name: "VS Code + the Angular Language Service extension",
      why: "Autocomplete and error checking inside the HTML templates.",
      link: "https://marketplace.visualstudio.com/items?itemName=Angular.ng-template",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Components only show things and report clicks. The TaskStore service owns the tasks as a signal, " +
      "and an effect saves them to localStorage after every change.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "form", label: "TaskForm / TaskList", icon: "📝" },
      { id: "app", label: "TaskApp", icon: "🅰️" },
      { id: "store", label: "TaskStore", icon: "🗃️" },
      { id: "storage", label: "TaskStorage", icon: "💾" },
      { id: "ls", label: "localStorage", icon: "🌐" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "user", to: "form", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "form", to: "app", label: "TaskForm validates the title and emits (submitted)." },
          { from: "app", to: "store", label: "TaskApp calls store.create({ title, completed: false })." },
          { from: "store", to: "storage", label: "The tasks signal changes → the effect calls storage.save(tasks)." },
          { from: "storage", to: "ls", label: "localStorage.setItem(\"crud-tasks\", json)." },
          { from: "app", to: "user", label: "The template reads store.tasks(), so the new task appears." },
        ],
      },
      {
        name: "Read",
        steps: [
          { from: "user", to: "app", label: "User opens the app." },
          { from: "app", to: "store", label: "inject(TaskStore) creates the store (once for the whole app)." },
          { from: "store", to: "storage", label: "signal(storage.load()) reads the saved tasks." },
          { from: "storage", to: "ls", label: "localStorage.getItem(\"crud-tasks\")." },
          { from: "store", to: "app", label: "store.tasks() returns the list → @for renders it." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "form", label: "User ticks a checkbox (or edits and clicks Save)." },
          { from: "form", to: "app", label: "TaskList emits (toggle) or (save)." },
          { from: "app", to: "store", label: "store.update(id, { title, completed })." },
          { from: "store", to: "ls", label: "The effect saves the new list." },
          { from: "app", to: "user", label: "The title is crossed out (or renamed)." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "form", label: "User clicks Delete." },
          { from: "form", to: "app", label: "TaskList emits (remove) with the task id." },
          { from: "app", to: "store", label: "store.remove(id) filters the task out." },
          { from: "store", to: "ls", label: "The effect saves the new list." },
          { from: "app", to: "user", label: "The task disappears." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Three layers, like the React version: components for the UI, a store service for the logic, " +
      "and a storage service that is the only code touching localStorage.",
    layers: [
      {
        name: "UI: components",
        description: "Show data and report user actions with outputs. No business logic.",
        items: ["TaskApp", "TaskForm", "TaskList", "Button"],
      },
      {
        name: "State: TaskStore service",
        description: "Holds the tasks as a signal, with create, update and remove.",
        items: ["tasks()", "doneCount()", "create · update · remove"],
      },
      {
        name: "Data: TaskStorage service",
        description: "The only code that knows where data is stored.",
        items: ["load()", "save()"],
      },
      {
        name: "Storage",
        description: "Where data lives: the browser's localStorage.",
        items: ["localStorage (key: \"crud-tasks\")"],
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
        result: "All tasks are still there: they were saved in localStorage.",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The class diagram shows every component and service with its inputs, outputs, signals and methods. " +
      "The sequence diagrams show which method calls which, in order, for each user action.",
    classDiagram: {
      classes: [
        {
          id: "form",
          name: "TaskForm",
          stereotype: "component",
          attributes: [
            "+ initialTitle = input(\"\")",
            "+ submitLabel = input.required<string>()",
            "+ showCancel = input(false)",
            "# title = linkedSignal(initialTitle)",
            "# error = signal(\"\")",
          ],
          methods: ["+ submitted = output<string>()", "+ cancelled = output<void>()", "# handleSubmit(event): void"],
          col: 0,
          row: 0,
        },
        {
          id: "list",
          name: "TaskList",
          stereotype: "component",
          attributes: ["+ tasks = input.required<Task[]>()", "+ editingId = input<string | null>()"],
          methods: [
            "+ edit = output<string>()",
            "+ cancelEdit = output<void>()",
            "+ save = output<{ task, title }>()",
            "+ toggle = output<Task>()",
            "+ remove = output<string>()",
          ],
          col: 0,
          row: 1,
        },
        {
          id: "button",
          name: "Button",
          stereotype: "component  button[appButton]",
          attributes: ["+ variant = input<primary | secondary | danger>()"],
          methods: [],
          col: 0,
          row: 2,
        },
        {
          id: "app",
          name: "TaskApp",
          stereotype: "component",
          attributes: ["# store = inject(TaskStore)", "# editingId = signal<string | null>(null)"],
          methods: ["# add(title): void", "# save({ task, title }): void", "# toggle(task): void"],
          col: 1,
          row: 0,
        },
        {
          id: "store",
          name: "TaskStore",
          stereotype: "service (root)",
          attributes: ["- state = signal<Task[]>(storage.load())", "+ tasks: Signal<Task[]>  (read-only)", "+ doneCount = computed(...)"],
          methods: ["+ create(input: TaskInput): void", "+ update(id, input: TaskInput): void", "+ remove(id): void"],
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
          name: "TaskStorage",
          stereotype: "service (root)",
          attributes: ["- STORAGE_KEY = \"crud-tasks\""],
          methods: ["+ load(): Task[]", "+ save(tasks: Task[]): void"],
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
        { from: "app", to: "form", kind: "uses", label: "template" },
        { from: "app", to: "list", kind: "uses", label: "template" },
        { from: "list", to: "form", kind: "uses", label: "edit mode" },
        { from: "list", to: "button", kind: "uses", label: "template" },
        { from: "app", to: "store", kind: "has", label: "inject()" },
        { from: "store", to: "task", kind: "has", label: "Task[]" },
        { from: "input", to: "task", kind: "uses", label: "Pick<Task>" },
        { from: "store", to: "storage", kind: "has", label: "inject()" },
        { from: "storage", to: "ls", kind: "uses", label: "JSON" },
      ],
    },
    sequences: [
      {
        name: "Open the app (Read)",
        participants: [
          { id: "user", label: "User" },
          { id: "app", label: "TaskApp" },
          { id: "store", label: "TaskStore" },
          { id: "storage", label: "TaskStorage" },
          { id: "ls", label: "localStorage" },
        ],
        messages: [
          { from: "user", to: "app", label: "opens the page" },
          { from: "app", to: "store", label: "inject(TaskStore) (created once)" },
          { from: "store", to: "storage", label: "load()" },
          { from: "storage", to: "ls", label: "getItem(\"crud-tasks\")" },
          { from: "ls", to: "storage", label: "JSON text | null", reply: true },
          { from: "storage", to: "store", label: "Task[] ([] if broken)", reply: true },
          { from: "app", to: "store", label: "template reads tasks()" },
          { from: "app", to: "user", label: "@for renders the list", reply: true },
        ],
      },
      {
        name: "Add a task (Create)",
        participants: [
          { id: "user", label: "User" },
          { id: "form", label: "TaskForm" },
          { id: "app", label: "TaskApp" },
          { id: "store", label: "TaskStore" },
          { id: "storage", label: "TaskStorage" },
        ],
        messages: [
          { from: "user", to: "form", label: "types \"Buy milk\", clicks Add task" },
          { from: "form", to: "form", label: "handleSubmit(): trim + validate" },
          { from: "form", to: "app", label: "(submitted) emits \"Buy milk\"" },
          { from: "app", to: "store", label: "add() → create({ title, completed: false })" },
          { from: "store", to: "store", label: "state.update([...tasks, newTask])" },
          { from: "store", to: "storage", label: "effect → save(tasks)" },
          { from: "app", to: "user", label: "tasks() changed → the task appears", reply: true },
        ],
      },
      {
        name: "Edit and save (Update)",
        participants: [
          { id: "user", label: "User" },
          { id: "list", label: "TaskList" },
          { id: "form", label: "TaskForm" },
          { id: "app", label: "TaskApp" },
          { id: "store", label: "TaskStore" },
        ],
        messages: [
          { from: "user", to: "list", label: "clicks Edit" },
          { from: "list", to: "app", label: "(edit) emits task.id" },
          { from: "app", to: "app", label: "editingId.set(id)" },
          { from: "app", to: "list", label: "[editingId] → TaskList shows TaskForm", reply: true },
          { from: "user", to: "form", label: "changes the title, clicks Save" },
          { from: "form", to: "list", label: "(submitted) emits the new title" },
          { from: "list", to: "app", label: "(save) emits { task, title }" },
          { from: "app", to: "store", label: "update(id, { title, completed })" },
          { from: "app", to: "app", label: "editingId.set(null)" },
        ],
      },
      {
        name: "Delete a task",
        participants: [
          { id: "user", label: "User" },
          { id: "list", label: "TaskList" },
          { id: "app", label: "TaskApp" },
          { id: "store", label: "TaskStore" },
          { id: "storage", label: "TaskStorage" },
        ],
        messages: [
          { from: "user", to: "list", label: "clicks Delete" },
          { from: "list", to: "app", label: "(remove) emits task.id" },
          { from: "app", to: "store", label: "store.remove(id)" },
          { from: "store", to: "store", label: "state.update(tasks.filter(...))" },
          { from: "store", to: "storage", label: "effect → save(tasks)" },
          { from: "app", to: "user", label: "the task disappears", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Single responsibility", how: "TaskForm handles input, TaskList displays, TaskStore owns the data, TaskStorage talks to localStorage." },
      { principle: "Smart vs. presentational components", how: "Only TaskApp injects the store. TaskForm and TaskList get data through input() and report clicks through output()." },
      { principle: "Encapsulated state", how: "The writable signal is private; components get tasks as a read-only signal and change it only through create, update and remove." },
      { principle: "Immutability", how: "state.update always returns a new array ([...tasks], map, filter), so Angular sees the change." },
      { principle: "Scoped styles", how: "Each component's CSS only applies to that component (Angular's view encapsulation), like CSS Modules in React." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the Angular CLI and the dev server", link: "https://nodejs.org" },
      { name: "Angular CLI", version: "latest (via npx)", why: "Creates, serves and builds the project", link: "https://angular.dev/tools/cli" },
      {
        name: "VS Code + Angular Language Service",
        version: "latest",
        why: "Autocomplete and errors inside templates",
        link: "https://marketplace.visualstudio.com/items?itemName=Angular.ng-template",
      },
    ],
    dependencies: [
      { name: "@angular/core, @angular/common, @angular/platform-browser", kind: "dependency", why: "Angular itself: components, signals, templates. Installed by the CLI." },
      { name: "@angular/cli, @angular/build, typescript", kind: "devDependency", why: "Build tools and the dev server. Installed by the CLI." },
    ],
    commands: [
      {
        label: "Create the project (no routing, plain CSS, no server-side rendering)",
        command: "npx @angular/cli@latest new crud-angular --style=css --routing=false --ssr=false --skip-tests",
      },
      { label: "Go into the project folder", command: "cd crud-angular" },
      { label: "Start the dev server", command: "npm start" },
    ],
    note: "Open http://localhost:4200. If the CLI asks more questions (for example about AI tools), the default answer is fine.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "Same idea as the React lesson: a model, two services and four components. " +
        "In Angular every component is a folder with three files: .ts (logic), .html (template) and .css (styles).",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-angular/src/
├── app/
│   ├── models/task.ts             # the Task type
│   ├── services/
│   │   ├── task-storage.ts        # localStorage only
│   │   └── task-store.ts          # all CRUD logic (signals)
│   ├── components/
│   │   ├── button/                # button.ts + button.css
│   │   ├── task-form/             # task-form.ts + .html + .css
│   │   ├── task-list/             # task-list.ts + .html + .css
│   │   └── task-app/              # task-app.ts + .html + .css
│   └── app.ts                     # root component
├── main.ts                        # created by the CLI (keep it)
└── styles.css                     # page background only`,
        },
      ],
      tip: "Delete the CLI's app.html, app.css and app.spec.ts: our root component has an inline template.",
    },
    {
      title: "The Task model",
      description: "Exactly the same TypeScript types as in React. TaskInput is what the user can change.",
      files: [{ file: "src/app/models/task.ts", language: "ts", code: taskModelSrc }],
    },
    {
      title: "TaskStorage: the only code that touches localStorage",
      description:
        "@Injectable({ providedIn: \"root\" }) makes it a service: Angular creates one instance for the whole app " +
        "and gives it to anyone who calls inject(TaskStorage).",
      files: [{ file: "src/app/services/task-storage.ts", language: "angular-ts", code: taskStorageSrc }],
    },
    {
      title: "TaskStore: CRUD logic with signals",
      description:
        "This is the Angular version of React's useTasks hook. The tasks live in a private signal; components get a " +
        "read-only copy. computed() derives the done count, and effect() saves to localStorage whenever the list changes.",
      files: [{ file: "src/app/services/task-store.ts", language: "angular-ts", code: taskStoreSrc }],
      tip: "signal.update(fn) gets the current value and returns the new one, like setTasks(prev => ...) in React.",
    },
    {
      title: "Button: an attribute component",
      description:
        "selector: \"button[appButton]\" means it attaches to a real <button>, so type, disabled and (click) keep working. " +
        ":host is the button itself.",
      files: [
        { file: "src/app/components/button/button.ts", language: "angular-ts", code: buttonSrc },
        { file: "src/app/components/button/button.css", language: "css", code: buttonCssSrc },
      ],
    },
    {
      title: "TaskForm: inputs, outputs and validation",
      description:
        "Used for both Create (empty) and Update (pre-filled). linkedSignal starts as initialTitle and then follows what the user types. " +
        "On a valid submit it emits (submitted) with the clean title.",
      files: [
        { file: "src/app/components/task-form/task-form.ts", language: "angular-ts", code: taskFormSrc },
        { file: "src/app/components/task-form/task-form.html", language: "angular-html", code: taskFormHtmlSrc },
        { file: "src/app/components/task-form/task-form.css", language: "css", code: taskFormCssSrc },
      ],
      tip: "[value] sends data into the input; (input) listens for typing. Together they keep the signal and the box in sync.",
    },
    {
      title: "TaskList: @if, @for and outputs",
      description:
        "Shows every task with @for (track task.id helps Angular update only what changed). It owns no data: " +
        "every click becomes an output for TaskApp to handle.",
      files: [
        { file: "src/app/components/task-list/task-list.ts", language: "angular-ts", code: taskListSrc },
        { file: "src/app/components/task-list/task-list.html", language: "angular-html", code: taskListHtmlSrc },
        { file: "src/app/components/task-list/task-list.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "TaskApp: connect the store to the UI",
      description:
        "The only component that injects TaskStore. It passes store.tasks() down and turns the list's outputs into store calls.",
      files: [
        { file: "src/app/components/task-app/task-app.ts", language: "angular-ts", code: taskAppSrc },
        { file: "src/app/components/task-app/task-app.html", language: "angular-html", code: taskAppHtmlSrc },
        { file: "src/app/components/task-app/task-app.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "Root component and page styles",
      description: "Replace the CLI's app.ts and styles.css. main.ts from the CLI already starts App.",
      files: [
        { file: "src/app/app.ts", language: "angular-ts", code: appSrc },
        { file: "src/styles.css", language: "css", code: stylesSrc },
      ],
    },
    {
      title: "Run it and test every scenario",
      description:
        "Start the dev server, open http://localhost:4200, and try every scenario from the HLD section: add, empty title, edit, tick, delete, refresh.",
      command: "npm start",
      tip: "DevTools (F12) → Application → Local Storage shows the \"crud-tasks\" key changing as you click.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React version. Use the skill below (with Claude Code or GitHub Copilot) to build it in your own folder.",
    screenshots: [],
    skill: {
      name: "crud-angular-only",
      description:
        "Sets up a new Angular project and builds this Task Manager with signals and standalone components, following the lesson's design, then checks every scenario.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a filter bar: All / Active / Done, using a computed() signal.",
      "Add a \"Clear completed\" button that removes all done tasks.",
      "Show the created date under each task with Angular's date pipe.",
      "Compare with the React lesson: which parts felt easier in each?",
    ],
  },
};

export default angularCrudLesson;

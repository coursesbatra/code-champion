import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/playwright-testing/react.svg";
import editScreenshot from "../../assets/screenshots/playwright-testing/react/edit.png";
import errorScreenshot from "../../assets/screenshots/playwright-testing/react/error.png";
import listScreenshot from "../../assets/screenshots/playwright-testing/react/list.png";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/playwright-testing-react/SKILL.md?raw";

// The walkthrough shows the exact code of the finished project in demos/playwright-testing/react.
// Part 1: the app.
import mainSrc from "../../demos/playwright-testing/react/src/main.tsx?raw";
import indexCssSrc from "../../demos/playwright-testing/react/src/index.css?raw";
import appSrc from "../../demos/playwright-testing/react/src/App.tsx?raw";
import taskTypeSrc from "../../demos/playwright-testing/react/src/types/task.ts?raw";
import taskStorageSrc from "../../demos/playwright-testing/react/src/services/taskStorage.ts?raw";
import useTasksSrc from "../../demos/playwright-testing/react/src/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/playwright-testing/react/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/playwright-testing/react/src/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/playwright-testing/react/src/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/playwright-testing/react/src/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/playwright-testing/react/src/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/playwright-testing/react/src/components/TaskList/TaskList.module.css?raw";
import taskAppSrc from "../../demos/playwright-testing/react/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/playwright-testing/react/src/components/TaskApp/TaskApp.module.css?raw";
// Part 2: the Playwright tests.
import configSrc from "../../demos/playwright-testing/react/playwright.config.ts?raw";
import taskPageSrc from "../../demos/playwright-testing/react/e2e/pages/TaskPage.ts?raw";
import constantsSrc from "../../demos/playwright-testing/react/e2e/utils/constants.ts?raw";
import fixturesSrc from "../../demos/playwright-testing/react/e2e/utils/fixtures.ts?raw";
import taskStubsSrc from "../../demos/playwright-testing/react/e2e/stubs/tasks.ts?raw";
import createSpecSrc from "../../demos/playwright-testing/react/e2e/specs/create.spec.ts?raw";
import readSpecSrc from "../../demos/playwright-testing/react/e2e/specs/read.spec.ts?raw";
import updateSpecSrc from "../../demos/playwright-testing/react/e2e/specs/update.spec.ts?raw";
import deleteSpecSrc from "../../demos/playwright-testing/react/e2e/specs/delete.spec.ts?raw";

const ADD_SCRIPTS = `npm pkg set scripts.test:e2e="playwright test"
npm pkg set scripts.test:e2e:ui="playwright test --ui"
npm pkg set scripts.test:e2e:report="playwright show-report"`;

const playwrightReactLesson: Lesson = {
  title: "Playwright Testing in React",
  subtitle: "Set up the CRUD Task Manager, then let Playwright test it in real browsers for you.",

  // 1. What is it?
  whatIs: {
    summary:
      "Playwright is a tool that opens a real browser and uses your app like a person: it types, clicks and checks what is on the screen. " +
      "This is called end-to-end (E2E) testing. In this lesson you first set up the CRUD Task Manager, with the same features as the CRUD lesson. " +
      "Then you write Playwright tests for every feature, so one command tells you if something broke.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/playwright/playwright-original.svg",
      alt: "Playwright logo",
      caption: "Playwright: automated tests in Chromium, Firefox and WebKit",
    },
    overview: {
      src: overviewDiagram,
      alt: "Playwright Testing in React: Test file, then Playwright, then Real browsers, then Task Manager. Below: the steps for create, update, delete, refresh.",
    },
    terms: [
      { term: "End-to-end (E2E) test", meaning: "A test that uses the whole app through the browser, like a real user." },
      { term: "Locator", meaning: "How a test finds something on the page, e.g. the button named \"Add task\"." },
      { term: "Action", meaning: "Something the test does: fill, click, check, press." },
      { term: "Assertion", meaning: "Something that must be true, written with expect(). If it isn't, the test fails." },
      { term: "Auto-waiting", meaning: "Playwright waits until an element is ready, so you don't add delays yourself." },
      { term: "Page object", meaning: "One class that knows where everything is on a page, shared by all tests." },
      { term: "Fixture", meaning: "Something prepared before each test, e.g. the app already open." },
      { term: "Stub", meaning: "Ready-made data for a test, e.g. a list of invalid titles." },
    ],
    problemStatement:
      "Your Task Manager works today. But after every change you must add, edit, tick, delete and refresh by hand to be sure nothing broke, " +
      "and in more than one browser. Write Playwright tests that do all of it for you with one command.",
    goals: [
      "Set up the CRUD Task Manager as the app to test",
      "Install and configure Playwright, including starting the app automatically",
      "Find elements the way a user does: by role, label and text",
      "Test create, read, update and delete, plus validation and page refresh",
      "Keep tests short with a page object and a fixture",
      "Find out why a test failed with UI mode, the report and the trace",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    { name: "Node.js 22 or newer", why: "Runs the app and Playwright.", check: "node -v", link: "https://nodejs.org" },
    { name: "npm", why: "Installs packages. It comes with Node.js.", check: "npm -v" },
    { name: "VS Code", why: "A free code editor. It also has an official Playwright extension.", link: "https://code.visualstudio.com" },
    { name: "Free disk space (about 1 GB)", why: "Playwright downloads its own copies of three browsers." },
    { name: "React basics", why: "The app uses components, props, useState and a custom hook. The React CRUD lesson explains them slowly." },
    { name: "async / await", why: "Every browser action takes a moment, so tests wait for it with await." },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Press play and watch what happens when a test runs. Every test has the same shape: " +
      "open the app → do something → check the screen.",
    nodes: [
      { id: "test", label: "Test file", icon: "🧪" },
      { id: "page", label: "TaskPage", icon: "📄" },
      { id: "browser", label: "Browser", icon: "🌐" },
      { id: "app", label: "Task Manager", icon: "📋" },
      { id: "storage", label: "localStorage", icon: "💾" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "test", to: "page", label: "The test calls taskPage.addTask(\"Buy milk\")." },
          { from: "page", to: "browser", label: "TaskPage fills the input and clicks Add task." },
          { from: "browser", to: "app", label: "The app gets a real typing and click event." },
          { from: "app", to: "storage", label: "The app adds the task and saves the list." },
          { from: "app", to: "test", label: "expect() sees \"Buy milk\" and \"0 of 1 done\": the test passes." },
        ],
      },
      {
        name: "Refresh",
        steps: [
          { from: "test", to: "browser", label: "After adding tasks, the test calls page.reload()." },
          { from: "browser", to: "app", label: "The page loads again from the start." },
          { from: "storage", to: "app", label: "The app reads the saved tasks." },
          { from: "app", to: "test", label: "expect() finds the same 2 tasks: the test passes." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "test", to: "page", label: "The test calls startEditing(\"Finish homwork\")." },
          { from: "page", to: "browser", label: "TaskPage finds that row and clicks its Edit button." },
          { from: "test", to: "browser", label: "The test fills in the new title and clicks Save." },
          { from: "browser", to: "app", label: "The app updates the task." },
          { from: "app", to: "test", label: "expect() sees the new title and still only 1 task." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "test", to: "page", label: "The test calls deleteTask(\"Buy milk\")." },
          { from: "page", to: "browser", label: "TaskPage clicks Delete in that row only." },
          { from: "browser", to: "app", label: "The app removes the task." },
          { from: "app", to: "test", label: "expect() finds \"Walk the dog\" but not \"Buy milk\"." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "The tests live next to the app, in the e2e folder. They never import the app's code: they only use the browser, like a user does. " +
      "That is why you can change the code inside the app and the same tests still work.",
    layers: [
      {
        name: "Tests",
        description: "What must work, one file per CRUD operation.",
        items: ["create.spec.ts", "read.spec.ts", "update.spec.ts", "delete.spec.ts"],
      },
      {
        name: "Test helpers",
        description: "Open the app, find things on the page and hold the test data.",
        items: [
          "pages/TaskPage.ts: locators and actions",
          "stubs/tasks.ts: ready-made test data",
          "utils/fixtures.ts: opens the app for each test",
          "utils/constants.ts: messages, title limit, storage key",
        ],
      },
      {
        name: "Playwright",
        description: "Starts the app, runs every test in three browsers and writes the report.",
        items: ["playwright.config.ts", "Chromium · Firefox · WebKit"],
      },
      {
        name: "The app",
        description: "The React Task Manager, running on its own port for the tests.",
        items: ["TaskApp → useTasks → taskStorage", "http://localhost:5174"],
      },
    ],
    scenarios: [
      {
        title: "Add a task",
        given: "The list is empty.",
        steps: ["Fill in \"Buy milk\"", "Click Add task"],
        result: "The task is visible, not ticked, and the counter shows \"0 of 1 done\". (create.spec.ts)",
      },
      {
        title: "Invalid titles",
        given: "The list is empty.",
        steps: ["Try an empty title, only spaces, and 201 characters"],
        result: "The right error message appears each time and nothing is added. (create.spec.ts)",
      },
      {
        title: "Refresh the page",
        given: "Two tasks exist and one is done.",
        steps: ["Reload the page"],
        result: "Both tasks are still there and the same one is ticked. (read.spec.ts)",
      },
      {
        title: "Broken saved data",
        given: "localStorage contains text that is not valid JSON.",
        steps: ["Reload the page"],
        result: "The app shows the empty message instead of crashing. (read.spec.ts)",
      },
      {
        title: "Edit, then cancel",
        given: "One task exists.",
        steps: ["Click Edit", "Type another title", "Click Cancel"],
        result: "The old title is still there. (update.spec.ts)",
      },
      {
        title: "Delete one of two tasks",
        given: "\"Buy milk\" and \"Walk the dog\" exist.",
        steps: ["Click Delete on \"Buy milk\""],
        result: "Only \"Walk the dog\" is left, even after a refresh. (delete.spec.ts)",
      },
    ],
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram shows how the test files share one fixture and one page object. " +
      "The sequence diagrams show the exact order of calls while a test runs.",
    classDiagram: {
      classes: [
        {
          id: "specs",
          name: "*.spec.ts",
          stereotype: "tests",
          attributes: ["create · read · update · delete"],
          methods: ["+ test(name, async ({ taskPage }) => …)"],
          col: 0,
          row: 0,
        },
        {
          id: "config",
          name: "playwright.config",
          stereotype: "module",
          attributes: ["+ testDir = \"./e2e/specs\"", "+ use.baseURL: string", "+ projects: 3 browsers", "+ webServer.command: string"],
          methods: [],
          col: 0,
          row: 1,
        },
        {
          id: "fixtures",
          name: "utils/fixtures",
          stereotype: "module",
          attributes: ["+ taskPage: TaskPage  (fixture)"],
          methods: ["+ test", "+ expect"],
          col: 1,
          row: 0,
        },
        {
          id: "stubs",
          name: "stubs/tasks",
          stereotype: "module",
          attributes: ["+ longestTitle: string", "+ invalidTitles: { name, title, message }[]", "+ brokenSavedTasks: string"],
          methods: [],
          col: 1,
          row: 1,
        },
        {
          id: "constants",
          name: "utils/constants",
          stereotype: "module",
          attributes: ["+ STORAGE_KEY: string", "+ MAX_TITLE_LENGTH: number", "+ MESSAGES: object"],
          methods: [],
          col: 2,
          row: 1,
        },
        {
          id: "taskPage",
          name: "TaskPage",
          stereotype: "page object",
          attributes: [
            "+ page: Page",
            "+ newTitleInput: Locator",
            "+ tasks: Locator",
            "+ editInput: Locator",
            "+ error: Locator",
            "+ counter: Locator",
          ],
          methods: [
            "+ open(): Promise<void>",
            "+ task(title: string): Locator",
            "+ checkbox(title: string): Locator",
            "+ title(title: string): Locator",
            "+ addTask(title: string): Promise<void>",
            "+ startEditing(title: string): Promise<void>",
            "+ deleteTask(title: string): Promise<void>",
          ],
          col: 2,
          row: 0,
        },
        {
          id: "page",
          name: "Page",
          stereotype: "Playwright",
          attributes: [],
          methods: ["+ goto(url)", "+ reload()", "+ getByRole(role, options): Locator", "+ getByLabel(text): Locator", "+ getByText(text): Locator"],
          col: 3,
          row: 0,
        },
        {
          id: "app",
          name: "TaskApp",
          stereotype: "component",
          attributes: ["the app being tested"],
          methods: [],
          col: 3,
          row: 1,
        },
      ],
      relations: [
        { from: "specs", to: "fixtures", kind: "uses", label: "imports test" },
        { from: "specs", to: "stubs", kind: "uses", label: "test data" },
        { from: "stubs", to: "constants", kind: "uses", label: "messages, limit" },
        { from: "taskPage", to: "constants", kind: "uses", label: "messages" },
        { from: "fixtures", to: "taskPage", kind: "uses", label: "creates" },
        { from: "taskPage", to: "page", kind: "has", label: "page" },
        { from: "page", to: "app", kind: "uses", label: "opens in browser" },
        { from: "config", to: "specs", kind: "uses", label: "runs" },
      ],
    },
    sequences: [
      {
        name: "Start of a test run",
        participants: [
          { id: "dev", label: "Developer" },
          { id: "pw", label: "Playwright" },
          { id: "vite", label: "Vite server" },
          { id: "browser", label: "Browser" },
        ],
        messages: [
          { from: "dev", to: "pw", label: "npm run test:e2e" },
          { from: "pw", to: "vite", label: "npm run dev -- --port 5174 --strictPort" },
          { from: "vite", to: "pw", label: "the app answers", reply: true },
          { from: "pw", to: "browser", label: "new empty profile for each test" },
          { from: "browser", to: "pw", label: "test results", reply: true },
          { from: "pw", to: "vite", label: "stops the server" },
          { from: "pw", to: "dev", label: "passed / failed + HTML report", reply: true },
        ],
      },
      {
        name: "Test: adds a task to the list",
        participants: [
          { id: "test", label: "create.spec" },
          { id: "fixture", label: "fixtures" },
          { id: "tp", label: "TaskPage" },
          { id: "app", label: "Task Manager" },
        ],
        messages: [
          { from: "test", to: "fixture", label: "asks for taskPage" },
          { from: "fixture", to: "tp", label: "new TaskPage(page), open()" },
          { from: "tp", to: "app", label: "goto(\"/\")" },
          { from: "fixture", to: "test", label: "taskPage, ready to use", reply: true },
          { from: "test", to: "tp", label: "addTask(\"Buy milk\")" },
          { from: "tp", to: "app", label: "fill(title), click()" },
          { from: "test", to: "app", label: "expect(task).toBeVisible()" },
          { from: "app", to: "test", label: "found: test passes", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Test what the user sees", how: "Tests check text, buttons and checkboxes, never React state or CSS class names." },
      { principle: "Page object", how: "All locators are in TaskPage. If a button is renamed, you change one line, not every test." },
      { principle: "One folder per job", how: "Tests are in specs, locators in pages, test data in stubs, shared helpers in utils. You always know where to look." },
      { principle: "Independent tests", how: "Each test gets an empty browser profile and adds its own tasks, so tests can run in any order and at the same time." },
      { principle: "No fixed delays", how: "expect() tries again until the result is right or the time is up. waitForTimeout() is never needed." },
      { principle: "Own port", how: "Tests use port 5174 with --strictPort, so they don't open another Vite app that is already on 5173." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the dev server and Playwright", link: "https://nodejs.org" },
      { name: "npm", version: "10+", why: "Package manager (comes with Node.js)" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
      { name: "Playwright browsers", version: "installed by a command below", why: "Chromium, Firefox and WebKit (the engine behind Safari)", link: "https://playwright.dev/docs/browsers" },
    ],
    dependencies: [
      { name: "react, react-dom", kind: "dependency", why: "The library for building the app" },
      { name: "vite, @vitejs/plugin-react", kind: "devDependency", why: "Development server and build tool" },
      { name: "typescript, @types/react, @types/react-dom, @types/node", kind: "devDependency", why: "Types for the app, the config and the tests" },
      { name: "@playwright/test", kind: "devDependency", why: "Runs the tests and controls the browsers. The only package you add yourself." },
    ],
    commands: [
      { label: "App: create the project with the React + TypeScript template", command: "npm create vite@latest crud-playwright -- --template react-ts" },
      { label: "App: go into the project folder", command: "cd crud-playwright" },
      { label: "App: install the dependencies", command: "npm install" },
      { label: "Playwright: install the test runner", command: "npm install -D @playwright/test" },
      { label: "Playwright: download the browsers", command: "npx playwright install" },
      { label: "Playwright: add the test scripts to package.json", command: ADD_SCRIPTS },
    ],
    note:
      "The first three commands set up the app, the last three set up Playwright. " +
      "On Linux, use npx playwright install --with-deps to also install the system libraries the browsers need.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "The plan: app first, then tests",
      description:
        "The project has two parts. Part 1 (src) is the Task Manager, with the same features as the CRUD lesson. " +
        "Part 2 (e2e) is new: the Playwright tests. Delete src/App.css and src/assets, then create these folders.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-playwright/
├── src/                           # PART 1: the app
│   ├── types/task.ts
│   ├── services/taskStorage.ts
│   ├── hooks/useTasks.ts
│   ├── components/
│   │   ├── Button/
│   │   ├── TaskForm/
│   │   ├── TaskList/
│   │   └── TaskApp/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── e2e/                           # PART 2: the Playwright tests
│   ├── pages/
│   │   └── TaskPage.ts            # Page object: finds things on the page
│   ├── specs/                     # The tests, one file per CRUD operation
│   │   ├── create.spec.ts
│   │   ├── read.spec.ts
│   │   ├── update.spec.ts
│   │   └── delete.spec.ts
│   ├── stubs/
│   │   └── tasks.ts               # Ready-made test data
│   └── utils/
│       ├── constants.ts           # Messages, title limit, storage key
│       └── fixtures.ts            # Opens the app before each test
├── playwright.config.ts
└── package.json`,
        },
      ],
    },
    {
      title: "Part 1 · App: data, storage and CRUD logic",
      description:
        "The Task type describes the data, taskStorage reads and writes localStorage, and useTasks holds the create, update and delete functions.",
      files: [
        { file: "src/types/task.ts", language: "ts", code: taskTypeSrc },
        { file: "src/services/taskStorage.ts", language: "ts", code: taskStorageSrc },
        { file: "src/hooks/useTasks.ts", language: "ts", code: useTasksSrc },
      ],
      tip: "Want each file explained slowly? The React CRUD Task Manager lesson builds the same app one step at a time.",
    },
    {
      title: "Part 1 · App: button and form",
      description:
        "TaskForm is used for adding and editing. Notice aria-label=\"Task title\" and role=\"alert\": they help people who use screen readers, and our tests will use them too.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
      ],
    },
    {
      title: "Part 1 · App: list and page",
      description:
        "TaskList shows the tasks. The checkbox is inside a label with the task's title, so its name is the title. TaskApp connects everything.",
      files: [
        { file: "src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
        { file: "src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
        { file: "src/App.tsx", language: "tsx", code: appSrc },
        { file: "src/index.css", language: "css", code: indexCssSrc },
        { file: "src/main.tsx", language: "tsx", code: mainSrc },
      ],
    },
    {
      title: "Part 1 · App: run it once by hand",
      description:
        "Open http://localhost:5173. Add a task, edit it, tick it, refresh and delete it. " +
        "This is exactly what Playwright will do for you from now on.",
      command: "npm run dev",
      tip: "Get the app working before you write tests. Then a failing test tells you something useful.",
    },
    {
      title: "Part 2 · Playwright: configure it",
      description:
        "webServer starts the app before the tests and stops it afterwards. projects runs every test in three browsers. " +
        "When a test fails, Playwright keeps a screenshot and a trace (a recording of every step).",
      files: [
        { file: "playwright.config.ts", language: "ts", code: configSrc },
        { file: "Add to .gitignore", language: "text", code: "test-results\nplaywright-report" },
      ],
      tip: "If you skipped the Playwright commands in Set-up, run them now: the package, the browsers and the scripts.",
    },
    {
      title: "Part 2 · Playwright: constants and test data",
      description:
        "constants.ts holds the values that several files need: the messages, the title limit and the localStorage key. " +
        "stubs/tasks.ts holds ready-made test data, so the spec files stay short and easy to read.",
      files: [
        { file: "e2e/utils/constants.ts", language: "ts", code: constantsSrc },
        { file: "e2e/stubs/tasks.ts", language: "ts", code: taskStubsSrc },
      ],
      tip:
        "The messages are written again here and not imported from the app. If someone changes a message in the app by mistake, a test fails and tells you.",
    },
    {
      title: "Part 2 · Playwright: write the page object",
      description:
        "TaskPage knows how to find everything on the page. Use getByRole, getByLabel and getByText: they find things the way a user does. " +
        "Avoid CSS classes, because they change often.",
      files: [{ file: "e2e/pages/TaskPage.ts", language: "ts", code: taskPageSrc }],
      tip: "While a task is being edited there are two \"Task title\" inputs. That's why editInput only looks inside the list.",
    },
    {
      title: "Part 2 · Playwright: open the app for every test",
      description:
        "A fixture prepares something before a test. Ours opens the app and gives the test a ready TaskPage, so no test repeats that code.",
      files: [{ file: "e2e/utils/fixtures.ts", language: "ts", code: fixturesSrc }],
    },
    {
      title: "Part 2 · Playwright: test Create",
      description:
        "Your first tests! Each one does something, then checks the screen with expect(). " +
        "The invalid titles come from stubs/tasks.ts, so one test body covers three cases. We also test the limit: 200 characters is fine, 201 is not.",
      files: [{ file: "e2e/specs/create.spec.ts", language: "ts", code: createSpecSrc }],
      command: "npx playwright test create --project=chromium",
      tip: "Always write await before actions and before expect(). A missing await is the most common mistake in Playwright tests.",
    },
    {
      title: "Part 2 · Playwright: test Read",
      description:
        "Check the empty message, the order, and that tasks are still there after page.reload(). " +
        "The last test puts the broken data from our stubs in localStorage to prove that the app doesn't crash.",
      files: [{ file: "e2e/specs/read.spec.ts", language: "ts", code: readSpecSrc }],
      command: "npx playwright test read --project=chromium",
    },
    {
      title: "Part 2 · Playwright: test Update",
      description:
        "beforeEach adds one task before every test in the file. Then we test save, cancel, an empty title, and ticking the task on and off.",
      files: [{ file: "e2e/specs/update.spec.ts", language: "ts", code: updateSpecSrc }],
      command: "npx playwright test update --project=chromium",
    },
    {
      title: "Part 2 · Playwright: test Delete",
      description: "Start with two tasks, so the test can prove that only the chosen one is removed.",
      files: [{ file: "e2e/specs/delete.spec.ts", language: "ts", code: deleteSpecSrc }],
      command: "npx playwright test delete --project=chromium",
    },
    {
      title: "Part 2 · Playwright: run everything",
      description: "There are 19 tests and 3 browsers, so Playwright runs 57 tests. You don't need to start the app: Playwright does it.",
      command: "npm run test:e2e",
    },
    {
      title: "Part 2 · Playwright: watch the tests and find problems",
      description:
        "UI mode shows every test step by step, with the page before and after each action. " +
        "To practise, change \"Title is required.\" in TaskForm.tsx, run the tests, and see which ones fail. Then change it back.",
      command: "npm run test:e2e:ui",
      tip: "After a failed run, npm run test:e2e:report opens the report. Click a failed test to see its screenshot and trace.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "This is the app your tests will use: the same Task Manager as in the CRUD lesson. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the app and its Playwright tests in your own project.",
    screenshots: [
      {
        src: listScreenshot,
        alt: "Task Manager with four tasks, one marked as done",
        caption: "The list: create.spec.ts, read.spec.ts and delete.spec.ts check this screen.",
      },
      {
        src: editScreenshot,
        alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
        caption: "Edit mode: update.spec.ts tests Save, Cancel and an empty title.",
      },
      {
        src: errorScreenshot,
        alt: "Task Manager showing the error message Title is required",
        caption: "Validation: create.spec.ts checks this message.",
      },
    ],
    skill: {
      name: "playwright-testing-react",
      description:
        "Sets up the React Task Manager, adds Playwright, writes the end-to-end tests for every CRUD feature and runs them.",
      content: skillSrc,
    },
    nextSteps: [
      "Test that two tasks can be done at the same time and the counter shows \"2 of 2 done\".",
      "Test that a title over 200 characters is also refused in edit mode.",
      "Add a phone to the projects in playwright.config.ts (hint: devices[\"Pixel 7\"]).",
      "Add a \"Clear completed\" button to the app, but write its test first.",
    ],
  },
};

export default playwrightReactLesson;

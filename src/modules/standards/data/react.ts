import type { CodingStandard } from "./types";

export const reactStandard: CodingStandard = {
  id: "react",
  name: "React + TypeScript",
  kind: "language",
  tagline: "Small typed components, state that never mutates, logic in hooks.",
  logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
  color: "#0ea5e9",
  tools: [
    { name: "TypeScript (strict)", purpose: "Catch type mistakes before the browser does", link: "https://www.typescriptlang.org/tsconfig#strict" },
    { name: "ESLint + react-hooks plugin", purpose: "Find bugs and broken hook rules", link: "https://eslint.org" },
    { name: "Prettier", purpose: "Format every file the same way automatically", link: "https://prettier.io" },
  ],
  sections: [
    {
      title: "Components",
      rules: [
        {
          title: "One component per folder, with its own CSS Module",
          why: "Everything about a component lives together, and its class names can never clash with another component's.",
          good: {
            language: "text",
            code: `components/
└── TaskForm/
    ├── TaskForm.tsx
    ├── TaskForm.module.css
    └── index.ts`,
          },
          bad: {
            language: "text",
            code: `components/
├── TaskForm.tsx
├── TaskList.tsx
└── styles.css      ← one big global stylesheet`,
          },
        },
        {
          title: "PascalCase for components, useCamelCase for hooks",
          why: "React treats lowercase tags as HTML elements, and the use prefix tells React (and ESLint) that a function is a hook.",
          good: { language: "tsx", code: `function TaskList() { ... }\nfunction useTasks() { ... }` },
          bad: { language: "tsx", code: `function taskList() { ... }   // <taskList /> is treated as HTML\nfunction getTasks() { ... }   // a hook without the "use" prefix` },
        },
        {
          title: "Type props with an interface",
          why: "The editor autocompletes props and shows an error when a required prop is missing.",
          good: {
            language: "tsx",
            code: `interface TaskFormProps {
  submitLabel: string;
  onSubmit: (title: string) => void;
}

export function TaskForm({ submitLabel, onSubmit }: TaskFormProps) { ... }`,
          },
          bad: { language: "tsx", code: `export function TaskForm(props: any) { ... }` },
        },
        {
          title: "Keep components small: move logic into custom hooks",
          why: "Components describe the UI; hooks hold the logic. Each one is easier to read, reuse and test.",
          good: {
            language: "tsx",
            code: `function TaskApp() {
  const { tasks, createTask } = useTasks(); // logic lives in the hook
  return <TaskList tasks={tasks} />;
}`,
          },
        },
      ],
    },
    {
      title: "State",
      rules: [
        {
          title: "Never mutate state: always create a new array or object",
          why: "React compares references. If you change the same array, React doesn't see a change and won't re-render.",
          good: { language: "tsx", code: `setTasks((prev) => [...prev, newTask]);\nsetTasks((prev) => prev.filter((task) => task.id !== id));` },
          bad: { language: "tsx", code: `tasks.push(newTask);\nsetTasks(tasks); // same array: React may not re-render` },
        },
        {
          title: "Use a function update when new state depends on old state",
          why: "Several updates in a row then always use the latest value instead of a stale one.",
          good: { language: "tsx", code: `setCount((prev) => prev + 1);` },
          bad: { language: "tsx", code: `setCount(count + 1);` },
        },
        {
          title: "Derive values instead of storing them twice",
          why: "A value calculated from state can never get out of sync with it.",
          good: { language: "tsx", code: `const doneCount = tasks.filter((task) => task.completed).length;` },
          bad: {
            language: "tsx",
            code: `const [doneCount, setDoneCount] = useState(0);
useEffect(() => {
  setDoneCount(tasks.filter((task) => task.completed).length);
}, [tasks]);`,
          },
        },
      ],
    },
    {
      title: "Rendering & data",
      rules: [
        {
          title: "Use a stable, unique key in lists (not the index)",
          why: "With the index as key, deleting or reordering items can show the wrong data in the wrong row.",
          good: { language: "tsx", code: `{tasks.map((task) => <li key={task.id}>{task.title}</li>)}` },
          bad: { language: "tsx", code: `{tasks.map((task, index) => <li key={index}>{task.title}</li>)}` },
        },
        {
          title: "Keep API calls in a service file, not in components",
          why: "When the backend changes, you update one file instead of hunting through every component.",
          good: { language: "ts", code: `// services/taskApi.ts\nexport const taskApi = {\n  getAll: () => request<Task[]>("/tasks"),\n};` },
          bad: { language: "tsx", code: `// inside a component\nuseEffect(() => {\n  fetch("http://localhost:8000/api/tasks").then(...);\n}, []);` },
        },
        {
          title: "Never hard-code URLs or secrets: use environment variables",
          why: "The same code then runs on your laptop and in production with different settings.",
          good: { language: "ts", code: `const API_URL = import.meta.env.VITE_API_URL;` },
          bad: { language: "ts", code: `const API_URL = "http://localhost:8000/api";` },
        },
      ],
    },
  ],
};

import type { CodingStandard } from "./types";

export const cleanCodeStandard: CodingStandard = {
  id: "clean-code",
  name: "Clean code",
  kind: "platform",
  tagline: "Rules that make code easy to read in every language.",
  logo: "🧹",
  color: "#8b5cf6",
  tools: [
    { name: "A linter for your language", purpose: "ESLint, Ruff, Checkstyle... catch problems automatically" },
    { name: "A formatter", purpose: "Prettier, Ruff format, Spotless: stop arguing about spaces" },
    { name: "Code review", purpose: "A second pair of eyes catches what tools can't" },
  ],
  sections: [
    {
      title: "Naming",
      rules: [
        {
          title: "Use names that say what something is or does",
          why: "Code is read far more often than it is written. Good names remove the need for comments.",
          good: { language: "ts", code: `const completedTasks = tasks.filter((task) => task.completed);` },
          bad: { language: "ts", code: `const x = arr.filter((t) => t.c);` },
        },
        {
          title: "Replace magic numbers with named constants",
          why: "A name explains why the number exists, and you change it in one place.",
          good: { language: "ts", code: `const MAX_TITLE_LENGTH = 200;\nif (title.length > MAX_TITLE_LENGTH) { ... }` },
          bad: { language: "ts", code: `if (title.length > 200) { ... }` },
        },
      ],
    },
    {
      title: "Functions",
      rules: [
        {
          title: "One function, one job",
          why: "Small functions are easy to name, test and reuse. If you need \"and\" to describe it, split it.",
          good: { language: "ts", code: `validateTask(input);\nconst task = await saveTask(input);\nnotifyUser(task);` },
          bad: { language: "ts", code: `validateSaveAndNotify(input); // 120 lines doing three things` },
        },
        {
          title: "Return early instead of nesting",
          why: "Guard clauses handle the special cases first, so the main logic isn't buried in if-blocks.",
          good: {
            language: "ts",
            code: `function getTitle(task?: Task) {
  if (!task) return "Untitled";
  return task.title.trim();
}`,
          },
          bad: {
            language: "ts",
            code: `function getTitle(task?: Task) {
  if (task) {
    return task.title.trim();
  } else {
    return "Untitled";
  }
}`,
          },
        },
      ],
    },
    {
      title: "Comments & duplication",
      rules: [
        {
          title: "Comment why, not what",
          why: "The code already says what it does. A comment should explain the reason a reader can't see.",
          good: { language: "ts", code: `// Save after every change so tasks survive a page refresh.\nsaveTasks(tasks);` },
          bad: { language: "ts", code: `// call saveTasks with tasks\nsaveTasks(tasks);` },
        },
        {
          title: "Don't repeat yourself, but don't over-abstract",
          why: "Copy the same logic three times and you'll fix a bug in two places only. But one copy doesn't need a framework.",
          good: { language: "ts", code: `// one Button component with variants, reused everywhere\n<Button variant="danger">Delete</Button>` },
        },
        {
          title: "Delete dead code",
          why: "Commented-out code confuses readers. Git remembers the old version if you ever need it.",
          bad: { language: "ts", code: `// const oldTotal = calcOld(items);\n// if (useOld) { ... }` },
        },
      ],
    },
  ],
};

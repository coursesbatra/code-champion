import type { CodingStandard } from "./types";

export const gitStandard: CodingStandard = {
  id: "git",
  name: "Git & GitHub",
  kind: "platform",
  tagline: "Small commits with clear messages, short-lived branches, no secrets.",
  logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
  color: "#f05032",
  tools: [
    { name: "Git", purpose: "Version control", link: "https://git-scm.com" },
    { name: "Conventional Commits", purpose: "A shared format for commit messages", link: "https://www.conventionalcommits.org" },
    { name: ".gitignore", purpose: "Keep node_modules, build output and .env out of the repository" },
  ],
  sections: [
    {
      title: "Commits",
      rules: [
        {
          title: "Write commit messages in the Conventional Commits format",
          why: "Anyone can scan the history and see what changed: a feature, a fix, docs...",
          good: {
            language: "text",
            code: `feat: add delete button to task list
fix: keep tasks after page refresh
docs: explain how to run the backend
refactor: move API calls into taskApi.ts`,
          },
          bad: { language: "text", code: `update\nfixed stuff\nasdf\nfinal final v2` },
        },
        {
          title: "Make small commits that do one thing",
          why: "Small commits are easy to review and easy to undo if something breaks.",
          good: { language: "bash", code: `git add src/services/taskApi.ts\ngit commit -m "feat: add task API client"` },
          bad: { language: "bash", code: `git add .\ngit commit -m "everything from this week"` },
        },
      ],
    },
    {
      title: "Branches & pull requests",
      rules: [
        {
          title: "Work on a branch named after the change",
          why: "main always stays working, and the branch name tells reviewers what's inside.",
          good: { language: "bash", code: `git switch -c feature/task-filters\ngit switch -c fix/empty-title-error` },
          bad: { language: "bash", code: `# committing straight to main\ngit commit -m "try new idea"` },
        },
        {
          title: "Pull the latest main before you push",
          why: "You fix conflicts on your machine instead of breaking the shared branch.",
          good: { language: "bash", code: `git fetch origin\ngit rebase origin/main\ngit push` },
        },
        {
          title: "Explain the why in your pull request",
          why: "Reviewers need to know what problem you solved and how to test it.",
          good: {
            language: "text",
            code: `## What
Add All / Active / Done filters to the task list.

## How to test
1. Add three tasks and complete one
2. Click "Done": only the completed task is shown`,
          },
        },
      ],
    },
    {
      title: "Safety",
      rules: [
        {
          title: "Never commit secrets or .env files",
          why: "Anything pushed to GitHub can be copied, even if you delete it later. Rotate any secret that leaks.",
          good: { language: "text", code: `# .gitignore\nnode_modules\ndist\n.env` },
          bad: { language: "bash", code: `git add .env` },
        },
        {
          title: "Never force-push to a shared branch",
          why: "It rewrites history other people already have and can delete their work.",
          bad: { language: "bash", code: `git push --force origin main` },
        },
      ],
    },
  ],
};

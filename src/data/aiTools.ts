export interface AiTool {
  id: "claude" | "copilot";
  name: string;
  /** Short name used in sentences: "Claude builds the project...". */
  shortName: string;
  /** Folder in the learner's project where the tool looks for skills. */
  configFolder: ".claude" | ".github";
  /** Where to type the skill's slash command, e.g. "Open that folder in Claude Code". */
  openStep: string;
}

/** AI coding tools that can run a project skill. Both read the same SKILL.md; only the folder differs. */
export const AI_TOOLS: AiTool[] = [
  {
    id: "claude",
    name: "Claude Code",
    shortName: "Claude",
    configFolder: ".claude",
    openStep: "Open that folder in Claude Code",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    shortName: "Copilot",
    configFolder: ".github",
    openStep: "Open that folder in VS Code, switch Copilot Chat to Agent mode",
  },
];

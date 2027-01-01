export type SkillCategoryId = "frontend" | "backend" | "testing" | "docker" | "general";

export interface SkillCategory {
  id: SkillCategoryId;
  title: string;
  description: string;
  color: string;
}

/** One ready-made SKILL.md that members copy into their own project. */
export interface SkillFileEntry {
  /** Used in the URL, as the slash command and as the folder name. Must match `name` in the SKILL.md. */
  id: string;
  category: SkillCategoryId;
  icon: string;
  title: string;
  description: string;
  /** What happens after typing the command, e.g. "reviews your code" (shown after "Claude" / "Copilot"). */
  result: string;
}

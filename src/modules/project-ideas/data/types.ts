/** Same list as DIFFICULTIES in apps-script/Code.gs. */
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface IdeaInput {
  category: string;
  /** "" when the cell in the sheet is empty or isn't one of DIFFICULTIES. */
  difficulty: Difficulty | "";
  title: string;
  description: string;
}

/** One row of the ProjectIdeas tab, as the backend (apps-script/Code.gs → projectIdeas_) returns it. */
export interface ProjectIdea extends IdeaInput {
  /** The sheet row. */
  id: number;
}

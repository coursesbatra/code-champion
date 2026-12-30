import type { InstallStep } from "../../../types/lesson";

/** "See and query your data": different tools to look inside the database, and useful queries. */
export interface ExploreGuide {
  intro: string;
  /** The learner picks one, e.g. "Option 1: Compass (visual)". */
  options: { name: string; steps: InstallStep[] }[];
  queryHeaders: string[];
  /** First cell: what the query does. The other cells are code. */
  queries: string[][];
  goodToKnow: string[];
}

/** One database set-up guide, shown as a tab on /setup. */
export interface SetupGuide {
  /** Used in the URL: /setup/<id>. */
  id: string;
  name: string;
  icon: string;
  /** Who this way is for, e.g. "Windows · create everything with clicks". */
  bestFor: string;
  intro: string;
  note?: string;
  steps: InstallStep[];
  explore: ExploreGuide;
  /** [setting, value] rows, e.g. ["Port", "5432"]. */
  connection: [string, string][];
  troubleshooting: { problem: string; fix: string }[];
}

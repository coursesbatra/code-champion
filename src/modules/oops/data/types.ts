/** The languages every code example is written in (the site's four languages). */
export type CodeLanguage = "typescript" | "java" | "python" | "csharp";

export const CODE_LANGUAGES: { id: CodeLanguage; label: string; shiki: string; file: string }[] = [
  { id: "typescript", label: "TypeScript", shiki: "ts", file: "example.ts" },
  { id: "java", label: "Java", shiki: "java", file: "Example.java" },
  { id: "python", label: "Python", shiki: "python", file: "example.py" },
  { id: "csharp", label: "C#", shiki: "csharp", file: "Example.cs" },
];

export interface OopConcept {
  id: string;
  name: string;
  icon: string;
  /** Accent color of the concept's cards and page. */
  color: string;
  /** One line, shown on the overview card. */
  tagline: string;
  definition: string;
  analogy: { title: string; text: string };
  /** The key ideas, in order. */
  points: string[];
  /** What the interactive visualization shows. */
  visualHint: string;
  code: Record<CodeLanguage, string>;
  mistakes: string[];
  takeaway: string;
}

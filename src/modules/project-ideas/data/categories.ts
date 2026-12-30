import type { ProjectIdea } from "./types";

export const sameCategory = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The categories in use, in sheet order. "react" and "React" count as one. */
export function categoriesOf(ideas: ProjectIdea[]): string[] {
  const categories: string[] = [];
  for (const { category } of ideas) {
    if (!categories.some((known) => sameCategory(known, category))) categories.push(category);
  }
  return categories;
}

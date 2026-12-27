import { genai } from "./languages/genai";
import { java } from "./languages/java";
import { javascript } from "./languages/javascript";
import { python } from "./languages/python";
import type { CatalogLanguage, LanguageDefinition, Stack } from "./types";

/**
 * PREVIEW: the home page structure, Language → Stack → Project.
 * One file per language in languages/. To add a language: create its file and add it to the list below.
 *
 * Only the home page reads the catalog. Lessons still use languages.ts / projects.ts and their
 * existing URLs (/learn/<language>/<project>), so nothing else changes until the structure is agreed.
 */
const definitions: LanguageDefinition[] = [javascript, java, python, genai];

export type { CatalogLanguage, CatalogProject, ProjectTab, Stack, Tech } from "./types";

/** The languages for step 1 (without their stacks). */
export const catalogLanguages: CatalogLanguage[] = definitions.map(({ id, name, tagline, logo, color, tabs }) => ({
  id,
  name,
  tagline,
  logo,
  color,
  tabs,
}));

/** Every stack, each tagged with its language id. */
export const stacks: Stack[] = definitions.flatMap(({ id, stacks: languageStacks }) =>
  languageStacks.map((stack) => ({ ...stack, languageId: id })),
);

/** Old home URLs (/react, /angular, /nodejs) → their place in the new structure. */
export const legacyLanguagePaths: Record<string, string> = {
  react: "/javascript/react",
  angular: "/javascript/angular",
  nodejs: "/javascript/react-node",
};

export function findCatalogLanguage(id: string | undefined) {
  return catalogLanguages.find((language) => language.id === id);
}

export function getStacks(languageId: string | undefined) {
  return stacks.filter((stack) => stack.languageId === languageId);
}

export function findStack(languageId: string | undefined, stackId: string | undefined) {
  return stacks.find((stack) => stack.languageId === languageId && stack.id === stackId);
}

export function stackName(stack: Stack) {
  return stack.backend ? `${stack.frontend.name} + ${stack.backend.name}` : `${stack.frontend.name} (frontend only)`;
}

/** Counts for a language card: all projects of all its stacks and tabs. */
export function countProjects(languageId: string) {
  const groups = [...getStacks(languageId), ...(findCatalogLanguage(languageId)?.tabs ?? [])];
  const projects = groups.flatMap((group) => group.projects);
  return { total: projects.length, ready: projects.filter((project) => project.status === "ready").length };
}

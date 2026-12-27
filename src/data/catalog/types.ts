import type { Level } from "../projects";

/** A framework shown on a stack card (React, Spring Boot…). */
export interface Tech {
  name: string;
  logo: string;
}

export interface CatalogProject {
  title: string;
  description: string;
  level: Level;
  status: "ready" | "coming-soon";
  /** Existing lesson URL, for ready projects. */
  lessonPath?: string;
}

/** A frontend + backend combination and the projects built with it. */
export interface Stack {
  id: string;
  languageId: string;
  frontend: Tech;
  /** null = frontend only (no server). */
  backend: Tech | null;
  description: string;
  projects: CatalogProject[];
}

/** A tab that groups projects, for entries without stacks (GenAI: Node.js, Python). */
export interface ProjectTab {
  id: string;
  name: string;
  logo: string;
  projects: CatalogProject[];
}

export interface CatalogLanguage {
  id: string;
  name: string;
  tagline: string;
  logo: string;
  color: string;
  /** Only for entries that show project tabs instead of stacks (GenAI). */
  tabs?: ProjectTab[];
}

/**
 * What one file in languages/ exports: the language with its stacks.
 * Stacks don't repeat languageId: index.ts adds it.
 */
export interface LanguageDefinition extends CatalogLanguage {
  stacks: Omit<Stack, "languageId">[];
}

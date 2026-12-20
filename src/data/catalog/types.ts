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

export interface CatalogLanguage {
  id: string;
  name: string;
  tagline: string;
  logo: string;
  color: string;
}

/**
 * What one file in languages/ exports: the language with its stacks.
 * Stacks don't repeat languageId: index.ts adds it.
 */
export interface LanguageDefinition extends CatalogLanguage {
  stacks: Omit<Stack, "languageId">[];
}

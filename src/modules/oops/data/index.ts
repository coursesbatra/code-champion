import { concepts } from "./concepts";

export { concepts } from "./concepts";
export { CODE_LANGUAGES } from "./types";
export type { CodeLanguage, OopConcept } from "./types";

export function findConcept(conceptId: string | undefined) {
  return concepts.find((concept) => concept.id === conceptId);
}

import type { Lesson } from "../types/lesson";
import { loadEncryptedModule } from "../protected/loader";

/**
 * Lessons are paid content, so none of them is in the main bundle. Each file
 * content/<projectId>/<languageId>.tsx (with `export default`) becomes its own chunk:
 * - in dev (`npm run dev`) it is imported as normal code,
 * - in a build it is encrypted (vite-plugins/encryptLessons.ts) and decrypted after login (../protected/loader.ts).
 */
const modules = import.meta.glob<{ default: Lesson }>("./*/*.tsx");

/** "./crud/react.tsx" → "react/crud" (the same key as /learn/:languageId/:projectId). */
const pathByKey = new Map<string, string>(
  Object.keys(modules).map((path): [string, string] => {
    const [, projectId, file] = path.split("/");
    return [`${file.replace(/\.tsx$/, "")}/${projectId}`, path];
  }),
);

export function hasLesson(languageId?: string, projectId?: string): boolean {
  return pathByKey.has(`${languageId}/${projectId}`);
}

/** Loads a lesson. `getKey` gives the decryption key and is only called in a production build. */
export async function loadLesson(
  languageId: string,
  projectId: string,
  getKey: () => Promise<CryptoKey>,
): Promise<Lesson> {
  const lessonKey = `${languageId}/${projectId}`;
  const path = pathByKey.get(lessonKey);
  if (!path) throw new Error("Lesson not found.");

  if (import.meta.env.DEV) return (await modules[path]()).default;
  const module = await loadEncryptedModule<{ default: Lesson }>(lessonKey, await getKey());
  return module.default;
}

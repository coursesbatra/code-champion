import { createCipheriv, randomBytes } from "node:crypto";
import { posix } from "node:path";
import type { Plugin } from "vite";

/**
 * Build-time encryption of members-only code (only for `vite build`, never in dev).
 *
 * Paid content: lessons (src/content/<project>/<language>.tsx), the demo code they show (src/demos/**), the skill
 * files (.claude/skills/**) and the members-only modules (src/modules/oops|setup|standards|status-codes, except their
 * public routes.tsx and index.ts), and the full texts in src/modules/skill-files (its list page is public). Lessons and each module's members.ts are loaded with import(), so Vite puts them
 * in their own chunks. This plugin then:
 *   1. encrypts every chunk that contains paid content with AES-256-GCM (key = LESSON_KEY from .env.local),
 *   2. writes it as lessons/<name>.bin (12-byte IV + ciphertext + auth tag) and deletes the readable .js file,
 *   3. writes lessons/manifest.json: which file holds which entry ("react/crud", "module:oops"), which encrypted
 *      files it needs first, and which CSS files to load with it.
 *
 * In the browser, src/protected/loader.ts asks the backend for the key (paid sessions only), decrypts the file
 * in memory and runs it. Imports inside an encrypted chunk are rewritten to placeholders the loader fills in:
 *   __LESSON_BASE__<file>      → the site URL + file   (normal public chunks, e.g. React)
 *   __LESSON_DEP__<file>__     → a decrypted copy of another encrypted chunk
 */

const PAID = [
  /[\\/]src[\\/]content[\\/]/,
  /[\\/]src[\\/]demos[\\/]/,
  /[\\/]\.claude[\\/]skills[\\/]/,
  /[\\/]src[\\/]modules[\\/](oops|setup|standards|status-codes)[\\/]/,
  // The list of SKILL files is public; the files themselves are paid.
  /[\\/]src[\\/]modules[\\/]skill-files[\\/](skills[\\/]|pages[\\/]SkillFileDetailPage[\\/]|data[\\/]contents\.ts|members\.ts)/,
];
/** Public files inside paid folders: the list of lessons, and each module's routes and public API. */
const PUBLIC = [
  /[\\/]src[\\/]content[\\/]index\.ts$/,
  /[\\/]src[\\/]modules[\\/][^\\/]+[\\/](routes\.tsx|index\.ts)$/,
];
/** src/content/<project>/<language>.tsx → "<language>/<project>" (the key used in /learn/:languageId/:projectId). */
const LESSON_FILE = /[\\/]src[\\/]content[\\/]([^\\/]+)[\\/]([^\\/]+)\.tsx$/;
/** src/modules/<name>/members.ts → "module:<name>". */
const MODULE_FILE = /[\\/]src[\\/]modules[\\/]([^\\/]+)[\\/]members\.ts$/;

interface Chunk {
  type: "chunk";
  fileName: string;
  code: string;
  isEntry: boolean;
  facadeModuleId: string | null;
  moduleIds: string[];
  imports: string[];
  dynamicImports: string[];
  viteMetadata?: { importedCss?: Set<string> };
}

function isPaid(id: string) {
  return !PUBLIC.some((pattern) => pattern.test(id)) && PAID.some((pattern) => pattern.test(id));
}

/** How Rollup writes an import of `target` inside `from`, e.g. "./index-abc.js". */
function specifier(from: string, target: string) {
  const relative = posix.relative(posix.dirname(from), target);
  return relative.startsWith(".") ? relative : `./${relative}`;
}

function replaceSpecifier(code: string, spec: string, replacement: string) {
  return code.split(`"${spec}"`).join(`"${replacement}"`).split(`'${spec}'`).join(`'${replacement}'`);
}

function encrypt(source: string, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(source, "utf8"), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]);
}

export function encryptLessons(keyBase64: string | undefined): Plugin {
  return {
    name: "encrypt-lessons",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      if (!keyBase64) {
        this.error(
          "LESSON_KEY is missing. Add it to .env.local (see apps-script/Code.gs). " +
            "Without it the lessons would be published unencrypted.",
        );
      }
      const key = Buffer.from(keyBase64, "base64");
      if (key.length !== 32) this.error("LESSON_KEY must be 32 random bytes written in base64 (44 characters).");

      const chunks = Object.values(bundle).filter((file) => file.type === "chunk") as unknown as Chunk[];
      const paid = chunks.filter((chunk) => chunk.moduleIds.some(isPaid));
      const paidFiles = new Set(paid.map((chunk) => chunk.fileName));
      const binName = (fileName: string) => `lessons/${posix.basename(fileName).replace(/\.js$/, ".bin")}`;

      // Paid content must never sit in a chunk that loads without the key.
      for (const chunk of chunks) {
        if (paidFiles.has(chunk.fileName)) {
          if (chunk.isEntry) this.error(`Paid lesson content ended up in the entry chunk ${chunk.fileName}.`);
          continue;
        }
        const leaked = chunk.imports.find((file) => paidFiles.has(file));
        if (leaked) this.error(`${chunk.fileName} imports the encrypted chunk ${leaked} directly.`);
      }

      const manifest: { entries: Record<string, string>; deps: Record<string, string[]>; css: Record<string, string[]> } = {
        entries: {},
        deps: {},
        css: {},
      };
      const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
      /** CSS of a chunk and of every chunk it imports (Vite would load these on import(); the loader does it here). */
      const cssOf = (fileName: string, seen = new Set<string>()): string[] => {
        if (seen.has(fileName)) return [];
        seen.add(fileName);
        const chunk = byName.get(fileName);
        if (!chunk) return [];
        return [...(chunk.viteMetadata?.importedCss ?? []), ...chunk.imports.flatMap((dep) => cssOf(dep, seen))];
      };

      for (const chunk of paid) {
        const file = binName(chunk.fileName);
        let code = chunk.code;
        const deps: string[] = [];

        for (const target of chunk.imports) {
          const spec = specifier(chunk.fileName, target);
          if (paidFiles.has(target)) {
            deps.push(binName(target));
            code = replaceSpecifier(code, spec, `__LESSON_DEP__${binName(target)}__`);
          } else {
            code = replaceSpecifier(code, spec, `__LESSON_BASE__${target}`);
          }
        }
        for (const target of chunk.dynamicImports) {
          code = replaceSpecifier(code, specifier(chunk.fileName, target), `__LESSON_BASE__${target}`);
        }

        manifest.deps[file] = deps;
        manifest.css[file] = [...new Set(cssOf(chunk.fileName))];
        const lesson = chunk.facadeModuleId?.match(LESSON_FILE);
        if (lesson) manifest.entries[`${lesson[2]}/${lesson[1]}`] = file;
        const module = chunk.facadeModuleId?.match(MODULE_FILE);
        if (module) manifest.entries[`module:${module[1]}`] = file;

        this.emitFile({ type: "asset", fileName: file, source: encrypt(code, key) });
        delete bundle[chunk.fileName];
        delete bundle[`${chunk.fileName}.map`];
      }

      this.emitFile({ type: "asset", fileName: "lessons/manifest.json", source: JSON.stringify(manifest) });
      this.info?.(`encrypted ${paid.length} chunk(s), ${Object.keys(manifest.entries).length} entries`);
    },
  };
}

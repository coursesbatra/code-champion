import type { BundledLanguage, Highlighter } from "shiki";

/** Code blocks are dark in both site themes, so one dark theme is enough. */
const THEME = "github-dark";

/** Our own names → Shiki language ids. Anything Shiki knows (java, python, sql, yaml...) works directly. */
const ALIASES: Record<string, string> = {
  terminal: "bash",
  shell: "bash",
  cmd: "bat",
  plain: "text",
};

let shikiPromise: Promise<typeof import("shiki")> | null = null;
let highlighterPromise: Promise<Highlighter> | null = null;

/** Shiki is downloaded only when the first code block appears, not on every page. */
function loadShiki() {
  shikiPromise ??= import("shiki");
  return shikiPromise;
}

/** One shared highlighter. Each language is downloaded the first time it is used. */
async function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= loadShiki().then(({ createHighlighter }) =>
    createHighlighter({ themes: [THEME], langs: [] }),
  );
  return highlighterPromise;
}

async function resolveLanguage(language?: string): Promise<BundledLanguage | "text"> {
  const name = (language ?? "text").toLowerCase();
  const id = ALIASES[name] ?? name;
  const { bundledLanguages } = await loadShiki();
  return id in bundledLanguages ? (id as BundledLanguage) : "text";
}

/** One load per language, shared by every code block that needs it. */
const languageLoads = new Map<string, Promise<void>>();
/** Loads run one after another: parallel loads break Shiki's grammars (python, angular-ts...). */
let loadQueue: Promise<void> = Promise.resolve();

function loadLanguage(highlighter: Highlighter, lang: BundledLanguage): Promise<void> {
  let load = languageLoads.get(lang);
  if (!load) {
    load = loadQueue.then(() => highlighter.loadLanguage(lang));
    // Keep the queue going even if this load fails, and allow a retry later.
    loadQueue = load.catch(() => undefined);
    load.catch(() => languageLoads.delete(lang));
    languageLoads.set(lang, load);
  }
  return load;
}

/** Returns highlighted HTML for the code. Shiki escapes the code, so the HTML is safe to render. */
export async function highlight(code: string, language?: string): Promise<string> {
  const [lang, highlighter] = await Promise.all([resolveLanguage(language), getHighlighter()]);

  if (lang !== "text") {
    await loadLanguage(highlighter, lang);
  }

  return highlighter.codeToHtml(code, { lang, theme: THEME });
}

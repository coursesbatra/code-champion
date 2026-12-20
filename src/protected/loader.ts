/**
 * Loads members-only code in a production build (see vite-plugins/encryptLessons.ts).
 * An "entry" is a lesson ("react/crud") or a members-only module ("module:oops").
 *
 * 1. Read lessons/manifest.json: the entry's .bin file, the encrypted files it needs, and its CSS files.
 * 2. Download each .bin and decrypt it with the key from the backend (AES-256-GCM, Web Crypto).
 * 3. Fill in the import placeholders and run the code from a blob: URL, so it never exists as a readable file.
 */

interface Manifest {
  entries: Record<string, string>;
  deps: Record<string, string[]>;
  css: Record<string, string[]>;
}

const siteUrl = () => new URL(import.meta.env.BASE_URL, window.location.origin).href;

let manifestPromise: Promise<Manifest> | null = null;
/** .bin file → blob: URL of its decrypted code. Shared chunks are decrypted once, so modules stay single copies. */
const decrypted = new Map<string, Promise<string>>();
const stylesheets = new Map<string, Promise<void>>();

function getManifest() {
  manifestPromise ??= fetch(`${siteUrl()}lessons/manifest.json`, { cache: "no-cache" }).then((response) => {
    if (!response.ok) throw new Error("The members content list could not be loaded.");
    return response.json() as Promise<Manifest>;
  });
  manifestPromise.catch(() => (manifestPromise = null));
  return manifestPromise;
}

/** The CSS of encrypted chunks is a normal public file; Vite would load it on import(), so we do it here. */
function loadStylesheet(file: string) {
  let promise = stylesheets.get(file);
  if (!promise) {
    promise = new Promise<void>((resolve) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `${siteUrl()}${file}`;
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.append(link);
    });
    stylesheets.set(file, promise);
  }
  return promise;
}

function decryptFile(file: string, manifest: Manifest, key: CryptoKey): Promise<string> {
  const cached = decrypted.get(file);
  if (cached) return cached;

  const promise = (async () => {
    const deps = manifest.deps[file] ?? [];
    const [depUrls] = await Promise.all([
      Promise.all(deps.map((dep) => decryptFile(dep, manifest, key))),
      Promise.all((manifest.css[file] ?? []).map(loadStylesheet)),
    ]);

    const response = await fetch(`${siteUrl()}${file}`);
    if (!response.ok) throw new Error("A members file could not be downloaded.");
    const bytes = new Uint8Array(await response.arrayBuffer());
    const plain = await crypto.subtle
      .decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12))
      .catch(() => {
        throw new Error("This content could not be unlocked. Refresh the page and try again.");
      });

    let code = new TextDecoder().decode(plain);
    deps.forEach((dep, index) => {
      code = code.split(`__LESSON_DEP__${dep}__`).join(depUrls[index]);
    });
    code = code.split("__LESSON_BASE__").join(siteUrl());
    return URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
  })();

  decrypted.set(file, promise);
  promise.catch(() => decrypted.delete(file));
  return promise;
}

/** Decrypts and runs an entry ("react/crud", "module:oops") and returns its module. */
export async function loadEncryptedModule<T>(entry: string, key: CryptoKey): Promise<T> {
  const manifest = await getManifest();
  const file = manifest.entries[entry];
  if (!file) throw new Error("This content is not in the build.");
  const url = await decryptFile(file, manifest, key);
  return (await import(/* @vite-ignore */ url)) as T;
}

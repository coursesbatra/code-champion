/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The Apps Script web app URL (ends with /exec). Set it in .env.local. */
  readonly VITE_APPS_SCRIPT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

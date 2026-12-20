import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { encryptLessons } from "./vite-plugins/encryptLessons.ts";

export default defineConfig(({ mode }) => {
  // LESSON_KEY has no VITE_ prefix, so it is only read here at build time and never reaches the browser.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), encryptLessons(env.LESSON_KEY)],
    server: {
      // Let the dev server be opened through an ngrok tunnel.
      // The leading dot allows every subdomain, since free ngrok URLs can change between runs.
      allowedHosts: [".ngrok-free.dev"],
    },
    build: {
      // Shiki ships big grammar files for some languages (e.g. C++). They are separate
      // chunks that only download when a code block in that language is shown.
      chunkSizeWarningLimit: 1000,
    },
  };
});

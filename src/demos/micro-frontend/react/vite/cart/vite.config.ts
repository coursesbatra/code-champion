import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./", // load this app's files from its own server, not from the layout's
  plugins: [
    react(),
    federation({
      name: "cart",
      filename: "remoteEntry.js", // the file the layout downloads first
      exposes: {
        "./Cart": "./src/components/Cart/Cart.tsx",
      },
      // One copy of React for the whole page. Two copies break hooks.
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
      dts: false, // we write the types by hand in layout/src/remotes.d.ts
    }),
  ],
  css: {
    modules: { generateScopedName: "cart__[local]__[hash:base64:5]" }, // the app name prevents clashes
  },
  server: {
    port: 3002,
    strictPort: true, // fail instead of moving to another port the other apps don't know
    origin: "http://localhost:3002",
  },
});

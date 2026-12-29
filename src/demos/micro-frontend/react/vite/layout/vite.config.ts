import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Where the remotes live. In production, set these variables to the deployed URLs.
const PRODUCTS_URL = process.env.PRODUCTS_URL ?? "http://localhost:3001";
const CART_URL = process.env.CART_URL ?? "http://localhost:3002";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "layout",
      remotes: {
        products: { type: "module", name: "products", entry: `${PRODUCTS_URL}/remoteEntry.js` },
        cart: { type: "module", name: "cart", entry: `${CART_URL}/remoteEntry.js` },
      },
      // One copy of React for the whole page. Two copies break hooks.
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
      dts: false, // we write the types by hand in layout/src/remotes.d.ts
    }),
  ],
  css: {
    modules: { generateScopedName: "layout__[local]__[hash:base64:5]" }, // the app name prevents clashes
  },
  server: {
    port: 3000,
    strictPort: true, // fail instead of moving to another port the other apps don't know
    origin: "http://localhost:3000",
  },
});

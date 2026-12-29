---
name: micro-frontend-react-webpack
description: Sets up and builds "Micro Shop", a frontend-only micro-frontend project with three separate React + TypeScript apps (layout host, products remote, cart remote) joined at runtime with Module Federation, using Webpack 5, following the design of the website lesson /learn/react/micro-frontend. Use when the user wants to create, scaffold or rebuild the React micro-frontend project with Webpack 5.
---

# Micro-frontend shop: React + Module Federation with Webpack 5

Build three separate React apps that look like one website. `layout` is the parent (host). It downloads
the product list from `products` and the cart from `cart` while the page is running. There is no backend.
The React code is the same as in the Vite version of this skill; only the set-up files differ.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `micro-frontend` (in the current directory; stop if it already exists) |
| Ports for layout, products and cart? | 3000, 3001, 3002 |
| Build it all now, or teach step by step? | build |

If the user already has this project with Vite and wants to change to Webpack 5, do not create a new folder.
Follow "Switching from Vite" at the end.

## 2. Stack

- React 19 + TypeScript, Node.js 22.18+. CSS Modules only.
- `webpack` 5, `webpack-cli` 8, `webpack-dev-server` 6, `html-webpack-plugin`, `swc-loader` + `@swc/core` (TypeScript and JSX), `style-loader`, `css-loader` 7. Module Federation is built into Webpack.
- `react-router-dom` 7 in `layout` only. `concurrently` in the root folder, to start the three apps with one command.
- No other packages. Do not use Create React App: it is deprecated.

## 3. Specification

| App | Role | Port | Exposes | Props |
|-----|------|------|---------|-------|
| `layout` | host | 3000 | nothing | - |
| `products` | remote | 3001 | `./ProductList` | `onAddToCart(product)` |
| `cart` | remote | 3002 | `./Cart` | `items`, `onChangeQuantity(id, quantity)`, `onRemove(id)` |

- `Product`: `id`, `name`, `category`, `price`, `emoji`. Six sample products live in the products app.
- `CartItem`: `id`, `name`, `price`, `emoji`, `quantity`.

**Features**
- Header with the links "Products" (`/`) and "Cart (N)" (`/cart`); N is the total quantity.
- Product cards with picture (emoji), category, name, price in rupees and "Add to cart". A search box filters by name; no match shows "No products match your search.".
- Adding the same product again raises its quantity.
- Cart rows with − / + (− is disabled at 1), the row total and Remove, then the cart total. Empty cart: "Your cart is empty. Add a product first.".
- The cart survives a refresh: `localStorage` key `micro-frontend-cart`. Broken data gives an empty cart.
- If a remote's server is down, only its area shows "<name> is not available right now." with a "Try again" button (reloads the page). The header and the other remote keep working.
- `products` and `cart` also run alone on their own ports, with a small demo `App.tsx`.

## 4. Structure

```
micro-frontend/
├── package.json                  # install:all and dev (starts all three with concurrently)
├── .gitignore                    # node_modules, dist
├── layout/                       # HOST
│   ├── package.json, tsconfig.json, webpack.config.js, index.html
│   └── src/
│       ├── main.tsx              # only: import("./bootstrap")
│       ├── bootstrap.tsx         # createRoot(...).render(<App />)
│       ├── App.tsx               # routes; React.lazy for both remotes
│       ├── remotes.d.ts          # types of products/ProductList and cart/Cart
│       ├── css.d.ts, index.css   # CSS module types; page base styles
│       ├── types/cart.ts
│       ├── services/cartStorage.ts   # the only file that touches localStorage
│       ├── hooks/useCart.ts          # owns the cart: addToCart, changeQuantity, removeFromCart, count
│       └── components/Header/, RemoteBoundary/   # RemoteBoundary = error boundary + Suspense
├── products/                     # REMOTE: same set-up files, main.tsx, bootstrap.tsx, App.tsx (demo page)
│   └── src/ data/products.ts, types/product.ts, utils/formatPrice.ts, components/ProductList/, ProductCard/
└── cart/                         # REMOTE: same set-up files, main.tsx, bootstrap.tsx, App.tsx (demo page)
    └── src/ types/cart.ts, utils/formatPrice.ts, components/Cart/, CartItemRow/
```

## 5. Rules

- **No app imports files from another app's folder.** They meet only through Module Federation and props.
- The layout owns the cart. Remotes get data and callbacks as props; they never touch `localStorage`.
- `main.tsx` only does `import("./bootstrap")`, so the shared React is ready before any component runs.
- `react` and `react-dom` are `shared` with `singleton: true` in all three apps. Two copies of React break hooks.
- Exposed components use a default export, because `React.lazy` needs one.
- Wrap every remote in its own `RemoteBoundary`.
- A remote's `index.css` does not reach the layout, so exposed components must be styled by their own CSS Modules.
- Generated class names start with the app name, so styles from different apps never clash.

### Webpack 5 settings

- `ModuleFederationPlugin` comes from `require("webpack").container`.
- Remotes: `name`, `filename: "remoteEntry.js"`, `exposes`. Host: `remotes: { products: "products@http://localhost:3001/remoteEntry.js", ... }`, with the base URLs read from `PRODUCTS_URL` / `CART_URL` and these defaults.
- `output.publicPath`: `"auto"` in the remotes, `"/"` in the layout. `output.uniqueName`: the app name.
- `devServer`: the app's port; `historyApiFallback: true` in the layout; header `Access-Control-Allow-Origin: *` in the remotes.
- `swc-loader`: TypeScript parser with `tsx: true`, `react.runtime: "automatic"`. It does not check types, so `build` is `tsc && webpack --mode production`.
- `css-loader` 7 uses named exports by default. Set `modules: { auto: true, namedExport: false, exportLocalsConvention: "as-is", localIdentName: "<app>__[local]__[hash:base64:5]" }`.
- `index.html` has no script tag: `HtmlWebpackPlugin` adds it. `dev` is `webpack serve --mode development`.

## 6. Build steps

1. `node -v` must be 22.18 or newer (webpack-cli 8 needs it).
2. Create the folders and the root `package.json`. In each app write `package.json`, `tsconfig.json` (`noEmit`, `jsx: react-jsx`, `moduleResolution: bundler`, `include: ["src"]`), `index.html` and `webpack.config.js`.
3. Write `products`, then `cart`, then `layout`, so each remote can be tried alone first.
4. In the root folder: `npm install`, then `npm run install:all`.
5. `npm run build` must pass in each app.
6. `npm run dev` in the root folder, then open http://localhost:3000.

## 7. Verify

| # | Do this | Expect |
|---|---------|--------|
| 1 | Open `http://localhost:3001/remoteEntry.js` and `http://localhost:3002/remoteEntry.js` | JavaScript, not an error page |
| 2 | Open http://localhost:3001 and http://localhost:3002 | Each remote works alone |
| 3 | Open http://localhost:3000 | Header + six products |
| 4 | Add the same product twice | "Cart (2)"; one row with quantity 2 |
| 5 | Refresh `/cart` | The page loads and the items are still there |
| 6 | Stop only the products app, open `/` | "Products is not available right now."; the Cart page still works |
| 7 | Browser console on step 3 | No "Invalid hook call" error |

Stop only processes you started. If a port is busy, ask the user; do not close their program.

## 8. Teaching mode

Build in this order and explain why before each part: products alone → cart alone → the layout without remotes →
connect `products` → connect `cart` → stop one remote to see the error message. Let the learner run the app after each part.
Give hints before full solutions. The lesson at `/learn/react/micro-frontend` is the reference design.

## Switching from Vite

The `src/` folders stay exactly the same. In each of the three apps:

1. Show the user which files will be replaced, and wait for their OK.
2. Replace `package.json` and `index.html`, and swap `vite.config.ts` for `webpack.config.js`. Keep any packages the user added themselves.
3. Remove that app's `node_modules` and `package-lock.json`, then run `npm install`.
4. Switch **all three** apps together, then run the checks in section 7.

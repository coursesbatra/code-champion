import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/micro-frontend/react.svg";
import cartScreenshot from "../../assets/screenshots/micro-frontend/react/cart.png";
import productsScreenshot from "../../assets/screenshots/micro-frontend/react/products.png";
import remoteDownScreenshot from "../../assets/screenshots/micro-frontend/react/remote-down.png";

// Two skill files build this project: same React code, different build tool (read from .claude/skills/).
import webpackSkillSrc from "../../../.claude/skills/micro-frontend-react-webpack/SKILL.md?raw";
import viteSkillSrc from "../../../.claude/skills/micro-frontend-react-vite/SKILL.md?raw";

// The walkthrough shows the exact code in demos/micro-frontend/react. src/ is shared; webpack/ and vite/ hold the set-up files.
import rootPackageSrc from "../../demos/micro-frontend/react/package.json?raw";
import webpackProductsConfigSrc from "../../demos/micro-frontend/react/webpack/products/webpack.config.js?raw";
import webpackProductsPackageSrc from "../../demos/micro-frontend/react/webpack/products/package.json?raw";
import webpackProductsHtmlSrc from "../../demos/micro-frontend/react/webpack/products/index.html?raw";
import webpackCartConfigSrc from "../../demos/micro-frontend/react/webpack/cart/webpack.config.js?raw";
import webpackCartPackageSrc from "../../demos/micro-frontend/react/webpack/cart/package.json?raw";
import webpackCartHtmlSrc from "../../demos/micro-frontend/react/webpack/cart/index.html?raw";
import webpackLayoutConfigSrc from "../../demos/micro-frontend/react/webpack/layout/webpack.config.js?raw";
import webpackLayoutPackageSrc from "../../demos/micro-frontend/react/webpack/layout/package.json?raw";
import webpackLayoutHtmlSrc from "../../demos/micro-frontend/react/webpack/layout/index.html?raw";
import viteProductsConfigSrc from "../../demos/micro-frontend/react/vite/products/vite.config.ts?raw";
import viteProductsPackageSrc from "../../demos/micro-frontend/react/vite/products/package.json?raw";
import viteProductsHtmlSrc from "../../demos/micro-frontend/react/vite/products/index.html?raw";
import viteCartConfigSrc from "../../demos/micro-frontend/react/vite/cart/vite.config.ts?raw";
import viteCartPackageSrc from "../../demos/micro-frontend/react/vite/cart/package.json?raw";
import viteCartHtmlSrc from "../../demos/micro-frontend/react/vite/cart/index.html?raw";
import viteLayoutConfigSrc from "../../demos/micro-frontend/react/vite/layout/vite.config.ts?raw";
import viteLayoutPackageSrc from "../../demos/micro-frontend/react/vite/layout/package.json?raw";
import viteLayoutHtmlSrc from "../../demos/micro-frontend/react/vite/layout/index.html?raw";
import tsconfigSrc from "../../demos/micro-frontend/react/products/tsconfig.json?raw";
import mainSrc from "../../demos/micro-frontend/react/products/src/main.tsx?raw";
import bootstrapSrc from "../../demos/micro-frontend/react/products/src/bootstrap.tsx?raw";
import cssTypesSrc from "../../demos/micro-frontend/react/products/src/css.d.ts?raw";
import indexCssSrc from "../../demos/micro-frontend/react/products/src/index.css?raw";
import productTypeSrc from "../../demos/micro-frontend/react/products/src/types/product.ts?raw";
import productDataSrc from "../../demos/micro-frontend/react/products/src/data/products.ts?raw";
import formatPriceSrc from "../../demos/micro-frontend/react/products/src/utils/formatPrice.ts?raw";
import productCardSrc from "../../demos/micro-frontend/react/products/src/components/ProductCard/ProductCard.tsx?raw";
import productCardCssSrc from "../../demos/micro-frontend/react/products/src/components/ProductCard/ProductCard.module.css?raw";
import productListSrc from "../../demos/micro-frontend/react/products/src/components/ProductList/ProductList.tsx?raw";
import productListCssSrc from "../../demos/micro-frontend/react/products/src/components/ProductList/ProductList.module.css?raw";
import productsAppSrc from "../../demos/micro-frontend/react/products/src/App.tsx?raw";
import productsAppCssSrc from "../../demos/micro-frontend/react/products/src/App.module.css?raw";
import cartTypeSrc from "../../demos/micro-frontend/react/cart/src/types/cart.ts?raw";
import cartItemRowSrc from "../../demos/micro-frontend/react/cart/src/components/CartItemRow/CartItemRow.tsx?raw";
import cartItemRowCssSrc from "../../demos/micro-frontend/react/cart/src/components/CartItemRow/CartItemRow.module.css?raw";
import cartSrc from "../../demos/micro-frontend/react/cart/src/components/Cart/Cart.tsx?raw";
import cartCssSrc from "../../demos/micro-frontend/react/cart/src/components/Cart/Cart.module.css?raw";
import cartAppSrc from "../../demos/micro-frontend/react/cart/src/App.tsx?raw";
import cartAppCssSrc from "../../demos/micro-frontend/react/cart/src/App.module.css?raw";
import layoutTypeSrc from "../../demos/micro-frontend/react/layout/src/types/cart.ts?raw";
import cartStorageSrc from "../../demos/micro-frontend/react/layout/src/services/cartStorage.ts?raw";
import useCartSrc from "../../demos/micro-frontend/react/layout/src/hooks/useCart.ts?raw";
import headerSrc from "../../demos/micro-frontend/react/layout/src/components/Header/Header.tsx?raw";
import headerCssSrc from "../../demos/micro-frontend/react/layout/src/components/Header/Header.module.css?raw";
import remoteBoundarySrc from "../../demos/micro-frontend/react/layout/src/components/RemoteBoundary/RemoteBoundary.tsx?raw";
import remoteBoundaryCssSrc from "../../demos/micro-frontend/react/layout/src/components/RemoteBoundary/RemoteBoundary.module.css?raw";
import remotesTypesSrc from "../../demos/micro-frontend/react/layout/src/remotes.d.ts?raw";
import layoutAppSrc from "../../demos/micro-frontend/react/layout/src/App.tsx?raw";
import layoutAppCssSrc from "../../demos/micro-frontend/react/layout/src/App.module.css?raw";

export const reactMicroFrontendLesson: Lesson = {
  title: "Micro-frontend Shop in React",
  subtitle: "Three small React apps that work as one website. Set it up with Webpack or Vite.",

  // 1. What is it?
  whatIs: {
    summary:
      "A micro-frontend splits one big website into small apps that are built and deployed separately. " +
      "Think of a shopping mall: the building is one place, but every shop inside is run by its own team. " +
      "In this lesson the layout is the building, and products and cart are two shops inside it. " +
      "Module Federation joins them: the layout downloads the other apps' components while the page is running.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
      alt: "React logo",
      caption: "One website made of three separate React apps",
    },
    overview: {
      src: overviewDiagram,
      alt: "Micro-frontend Shop: User, then layout, then products and cart. Below: the steps for open the shop, add to cart, open the cart, an app is down.",
    },
    terms: [
      { term: "Micro-frontend", meaning: "A small frontend app that is one part of a bigger website." },
      { term: "Host", meaning: "The parent app that loads the others. Here: layout." },
      { term: "Remote", meaning: "A child app that shares components. Here: products and cart." },
      { term: "Module Federation", meaning: "The feature that lets one running app load code from another." },
      { term: "remoteEntry.js", meaning: "A remote's table of contents. The host downloads it first to find the components." },
      { term: "exposes / remotes", meaning: "exposes: what a remote shares. remotes: where the host finds it." },
      { term: "Shared singleton", meaning: "One copy of a library (React) used by every app on the page." },
      { term: "Webpack / Vite", meaning: "Build tools that turn your code into files for the browser. You choose one." },
    ],
    problemStatement:
      "An online shop has grown, and one team's small change forces everyone to test and release the whole site. " +
      "Split it into three apps: a layout with the header and pages, a product list, and a cart. " +
      "Users must still feel they are on one website, and if one app is down the rest must keep working.",
    goals: [
      "Explain host, remote, exposes, remotes and shared",
      "Set up Module Federation with Webpack or Vite, and know which files differ",
      "Load a component from another app with React.lazy",
      "Share cart data between separate apps using props",
      "Keep the site working when one remote is down",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    { name: "Node.js 22.18 or newer", why: "Runs the build tool and the three development servers.", check: "node -v", link: "https://nodejs.org" },
    { name: "npm", why: "Installs packages. It comes with Node.js.", check: "npm -v" },
    { name: "VS Code", why: "A free code editor with great React and TypeScript support.", link: "https://code.visualstudio.com" },
    { name: "React basics", why: "You will use components, props, useState and useEffect. The React CRUD lesson covers them all." },
    { name: "Free ports 3000, 3001 and 3002", why: "Each app runs on its own port, like three separate websites." },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Press play and watch the three apps work together. The remotes never talk to each other: " +
      "everything goes through the layout.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "layout", label: "layout :3000", icon: "🧩" },
      { id: "products", label: "products :3001", icon: "🛍️" },
      { id: "cart", label: "cart :3002", icon: "🛒" },
      { id: "storage", label: "localStorage", icon: "💾" },
    ],
    flows: [
      {
        name: "Open the shop",
        steps: [
          { from: "user", to: "layout", label: "User opens localhost:3000. The header appears straight away." },
          { from: "storage", to: "layout", label: "useCart loads the saved cart, so the header can show the count." },
          { from: "layout", to: "products", label: "React.lazy asks for products/ProductList; the browser downloads remoteEntry.js from port 3001." },
          { from: "products", to: "layout", label: "The ProductList code arrives and uses the layout's copy of React." },
          { from: "layout", to: "user", label: "\"Loading Products…\" is replaced by the product cards." },
        ],
      },
      {
        name: "Add to cart",
        steps: [
          { from: "user", to: "products", label: "User clicks Add to cart on Smart Watch." },
          { from: "products", to: "layout", label: "ProductList calls the onAddToCart(product) prop." },
          { from: "layout", to: "storage", label: "useCart adds the item, and the cart is saved." },
          { from: "layout", to: "user", label: "The header now shows Cart (1)." },
        ],
      },
      {
        name: "Change the cart",
        steps: [
          { from: "user", to: "layout", label: "User clicks Cart in the header." },
          { from: "layout", to: "cart", label: "The layout downloads cart/Cart from port 3002 and passes the items as props." },
          { from: "user", to: "cart", label: "User clicks + on Smart Watch." },
          { from: "cart", to: "layout", label: "Cart calls onChangeQuantity(id, 2)." },
          { from: "layout", to: "storage", label: "useCart updates the item and saves it." },
          { from: "layout", to: "cart", label: "New items flow down as props; Cart shows the new total." },
        ],
      },
      {
        name: "A remote is down",
        steps: [
          { from: "user", to: "layout", label: "User opens the shop while the products server is stopped." },
          { from: "layout", to: "products", label: "The download of remoteEntry.js from port 3001 fails." },
          { from: "layout", to: "user", label: "RemoteBoundary shows \"Products is not available right now.\" The header still works." },
          { from: "layout", to: "cart", label: "User opens the cart: it loads normally from port 3002." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "This is not one app with three folders. It is three apps, each with its own server, its own install and its own " +
      "release. They only meet in the user's browser. They are all frontend apps: each server just sends JavaScript and CSS files, " +
      "so there is no backend or database here.",
    serviceMap: {
      services: [
        {
          name: "products",
          role: "Remote (child)",
          address: "localhost:3001",
          items: ["Exposes ProductList", "Owns product data and search", "Can be released alone"],
          sends: "remoteEntry.js, then ProductList",
        },
        {
          name: "layout",
          role: "Host (parent)",
          address: "localhost:3000",
          items: ["Loads the two remotes", "Owns the header, pages and cart data", "Can be released alone"],
          sends: "the page itself, first",
          main: true,
        },
        {
          name: "cart",
          role: "Remote (child)",
          address: "localhost:3002",
          items: ["Exposes Cart", "Owns the cart screen", "Can be released alone"],
          sends: "remoteEntry.js, then Cart",
        },
      ],
      page: {
        title: "🌐 The user's browser: localhost:3000",
        parts: [
          { name: "Header: Products · Cart (3)", from: "from layout :3000", main: true },
          { name: "Page / shows ProductList", from: "downloaded from products :3001" },
          { name: "Page /cart shows Cart", from: "downloaded from cart :3002" },
        ],
      },
    },
    layersTitle: "Inside the layout app",
    layers: [
      { name: "Page and routes", description: "Shows the header and decides which remote to load.", items: ["App.tsx", "Header.tsx"] },
      { name: "Safety net around each remote", description: "Shows \"Loading\", or a message if that remote's server is down.", items: ["RemoteBoundary.tsx"] },
      { name: "Cart logic", description: "Owns the cart. Gives data and functions to the remotes as props.", items: ["useCart.ts"] },
      { name: "Storage", description: "The only code that saves the cart in the browser.", items: ["cartStorage.ts", "localStorage (key: \"micro-frontend-cart\")"] },
    ],
    scenarios: [
      { title: "Open the shop", given: "All three apps are running.", steps: ["Open http://localhost:3000"], result: "The header and six products appear, like one normal website." },
      { title: "Add the same product twice", given: "The cart is empty.", steps: ["Click Add to cart on Coffee Mug", "Click it again", "Open Cart"], result: "The header shows Cart (2), and the cart has one row with quantity 2 and total ₹698." },
      { title: "Refresh the cart page", given: "The cart has items.", steps: ["Open /cart", "Press F5"], result: "The page loads again and the items are still there." },
      { title: "One remote is down", given: "Only the products app is stopped.", steps: ["Refresh http://localhost:3000", "Click Cart"], result: "The products area shows a message with Try again. The header and the cart still work." },
      { title: "Work on one app alone", given: "Only the cart app is running.", steps: ["Open http://localhost:3002"], result: "The cart shows with sample items. The cart team doesn't need the other apps." },
      { title: "Switch the build tool", given: "The project runs with Webpack.", steps: ["Replace package.json, index.html and the config file in all three apps", "Reinstall", "Run npm run dev"], result: "The same shop runs with Vite. No file in src changed." },
    ],
  },

  // 4b. LLD
  lld: {
    intro:
      "Now the details. Each dashed frame is a separate app running on its own port. Look at the arrows that cross a frame: " +
      "there are only two, and both are downloads that happen while the page is running. Everything else stays inside one app.",
    classDiagram: {
      groups: [
        { name: "products app · port 3001", classIds: ["list", "card"] },
        { name: "layout app · port 3000", classIds: ["header", "app", "boundary", "hook", "storage"] },
        { name: "cart app · port 3002", classIds: ["cart", "row"] },
      ],
      classes: [
        { id: "list", name: "ProductList", stereotype: "exposed by products", attributes: ["- search: string  (state)"], methods: ["+ onAddToCart(product: Product): void"], col: 0, row: 1 },
        { id: "card", name: "ProductCard", stereotype: "component", attributes: ["+ product: Product"], methods: ["+ onAddToCart(product: Product): void"], col: 0, row: 2 },
        { id: "app", name: "App", stereotype: "layout component", attributes: ["- ProductList = lazy(...)", "- Cart = lazy(...)"], methods: ["+ render(): JSX.Element"], col: 1, row: 1 },
        { id: "boundary", name: "RemoteBoundary", stereotype: "error boundary", attributes: ["+ name: string", "- failed: boolean  (state)"], methods: ["+ getDerivedStateFromError()", "+ render(): ReactNode"], col: 1, row: 2 },
        { id: "header", name: "Header", stereotype: "component", attributes: ["+ cartCount: number"], methods: [], col: 1, row: 0 },
        { id: "hook", name: "useCart", stereotype: "hook", attributes: ["- items: CartItem[]  (state)", "+ count: number"], methods: ["+ addToCart(product: CartProduct): void", "+ changeQuantity(id, quantity): void", "+ removeFromCart(id: string): void"], col: 2, row: 2 },
        { id: "storage", name: "cartStorage", stereotype: "module", attributes: ["- STORAGE_KEY"], methods: ["+ loadCart(): CartItem[]", "+ saveCart(items: CartItem[]): void"], col: 2, row: 3 },
        { id: "cart", name: "Cart", stereotype: "exposed by cart", attributes: ["+ items: CartItem[]"], methods: ["+ onChangeQuantity(id, quantity): void", "+ onRemove(id: string): void"], col: 3, row: 1 },
        { id: "row", name: "CartItemRow", stereotype: "component", attributes: ["+ item: CartItem"], methods: ["+ onChangeQuantity(id, quantity): void", "+ onRemove(id: string): void"], col: 3, row: 2 },
      ],
      relations: [
        { from: "app", to: "list", kind: "uses", label: "downloads from :3001" },
        { from: "app", to: "cart", kind: "uses", label: "downloads from :3002" },
        { from: "app", to: "boundary", kind: "uses", label: "wraps remotes" },
        { from: "app", to: "header", kind: "uses", label: "renders" },
        { from: "app", to: "hook", kind: "uses", label: "calls" },
        { from: "hook", to: "storage", kind: "uses", label: "load / save" },
        { from: "list", to: "card", kind: "uses", label: "renders" },
        { from: "cart", to: "row", kind: "uses", label: "renders" },
      ],
    },
    sequences: [
      {
        name: "Load a remote",
        participants: [
          { id: "user", label: "User" },
          { id: "app", label: "App (layout)" },
          { id: "boundary", label: "RemoteBoundary" },
          { id: "mf", label: "Module Federation" },
          { id: "server", label: "products :3001" },
        ],
        messages: [
          { from: "user", to: "app", label: "opens /" },
          { from: "app", to: "boundary", label: "renders <ProductList /> inside" },
          { from: "boundary", to: "user", label: "\"Loading Products…\"", reply: true },
          { from: "app", to: "mf", label: "import(\"products/ProductList\")" },
          { from: "mf", to: "server", label: "GET /remoteEntry.js" },
          { from: "server", to: "mf", label: "list of exposed modules", reply: true },
          { from: "mf", to: "mf", label: "use one shared React" },
          { from: "mf", to: "server", label: "GET the ProductList code" },
          { from: "server", to: "mf", label: "JavaScript + CSS", reply: true },
          { from: "mf", to: "app", label: "{ default: ProductList }", reply: true },
          { from: "app", to: "user", label: "product cards", reply: true },
        ],
      },
      {
        name: "Add to cart",
        participants: [
          { id: "user", label: "User" },
          { id: "card", label: "ProductCard" },
          { id: "app", label: "App (layout)" },
          { id: "hook", label: "useCart" },
          { id: "storage", label: "cartStorage" },
        ],
        messages: [
          { from: "user", to: "card", label: "clicks Add to cart" },
          { from: "card", to: "app", label: "onAddToCart(product)" },
          { from: "app", to: "hook", label: "addToCart(product)" },
          { from: "hook", to: "hook", label: "setItems(new item, or quantity + 1)" },
          { from: "hook", to: "storage", label: "useEffect → saveCart(items)" },
          { from: "hook", to: "app", label: "new items and count", reply: true },
          { from: "app", to: "user", label: "Header shows Cart (1)", reply: true },
        ],
      },
      {
        name: "A remote is down",
        participants: [
          { id: "user", label: "User" },
          { id: "app", label: "App (layout)" },
          { id: "mf", label: "Module Federation" },
          { id: "boundary", label: "RemoteBoundary" },
        ],
        messages: [
          { from: "user", to: "app", label: "opens /" },
          { from: "app", to: "mf", label: "import(\"products/ProductList\")" },
          { from: "mf", to: "app", label: "rejected: remoteEntry.js not reachable", reply: true },
          { from: "app", to: "boundary", label: "React.lazy throws the error" },
          { from: "boundary", to: "boundary", label: "failed = true" },
          { from: "boundary", to: "user", label: "message + Try again", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Independent apps", how: "No app imports another app's files. The only connection is the exposed component and its props." },
      { principle: "One owner for shared data", how: "The layout owns the cart, so products and cart never need to know about each other." },
      { principle: "One copy of React", how: "react and react-dom are shared singletons. Two copies on one page break hooks." },
      { principle: "Failure isolation", how: "Each remote has its own RemoteBoundary, so one server going down affects only its own area." },
      { principle: "No style clashes", how: "CSS Modules class names start with the app name (products__card, cart__row)." },
      { principle: "Use it only when it helps", how: "Micro-frontends suit several teams working on a large site. For a small site, one normal React app is simpler." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22.18+", why: "Runs the build tool and dev servers", link: "https://nodejs.org" },
      { name: "npm", version: "10+", why: "Package manager (comes with Node.js)" },
      { name: "Option A: Webpack", version: "5", why: "Module Federation is built in. Best for learning how it works, and common in company projects", link: "https://webpack.js.org/concepts/module-federation/" },
      { name: "Option B: Vite", version: "8", why: "Less configuration and a fast dev server. Uses the Module Federation plugin", link: "https://module-federation.io/integrations/build-tool/vite" },
    ],
    dependencies: [
      { name: "react, react-dom", kind: "dependency", why: "Build and render the components (all three apps)" },
      { name: "react-router-dom", kind: "dependency", why: "The / and /cart pages (layout only)" },
      { name: "typescript, @types/react, @types/react-dom", kind: "devDependency", why: "Catch mistakes early" },
      { name: "concurrently", kind: "devDependency", why: "Starts the three apps with one command (root folder)" },
      { name: "Webpack: webpack, webpack-cli, webpack-dev-server", kind: "devDependency", why: "Build tool, its commands, and the dev server" },
      { name: "Webpack: html-webpack-plugin", kind: "devDependency", why: "Adds the script tag to index.html" },
      { name: "Webpack: swc-loader, @swc/core", kind: "devDependency", why: "Turn TypeScript and JSX into JavaScript" },
      { name: "Webpack: style-loader, css-loader", kind: "devDependency", why: "Let you import CSS and CSS Modules" },
      { name: "Vite: vite, @vitejs/plugin-react", kind: "devDependency", why: "Build tool and dev server, with React support" },
      { name: "Vite: @module-federation/vite", kind: "devDependency", why: "Adds Module Federation to Vite" },
    ],
    commands: [
      { label: "Create the three app folders", command: "mkdir micro-frontend\ncd micro-frontend\nmkdir layout\nmkdir products\nmkdir cart" },
      { label: "After adding the files from the Walkthrough: install the root tools", command: "npm install" },
      { label: "Install all three apps", command: "npm run install:all" },
      { label: "Start all three apps, then open http://localhost:3000", command: "npm run dev" },
    ],
    note:
      "Choose Webpack or Vite before you start. Only package.json, index.html and the config file are different; " +
      "the src folders and the commands above are the same. Not sure? Pick Webpack to learn how it works. " +
      "Create React App (CRA) is not used because it is deprecated.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Create the folders",
      description:
        "Make one folder with three apps inside. Each app is a complete project with its own package.json, so three teams could work without waiting for each other. Create a .gitignore with node_modules and dist too.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `micro-frontend/
├── package.json               # Starts all three apps with one command
├── layout/                    # HOST (parent), port 3000
│   ├── package.json, tsconfig.json, index.html
│   ├── webpack.config.js      # or vite.config.ts
│   └── src/
│       ├── main.tsx, bootstrap.tsx, App.tsx
│       ├── remotes.d.ts       # Types of the remote components
│       ├── hooks/useCart.ts   # Owns the cart
│       ├── services/cartStorage.ts
│       └── components/        # Header, RemoteBoundary
├── products/                  # REMOTE (child), port 3001
│   ├── (same set-up files)
│   └── src/components/        # ProductList (exposed), ProductCard
└── cart/                      # REMOTE (child), port 3002
    ├── (same set-up files)
    └── src/components/        # Cart (exposed), CartItemRow`,
        },
        { file: "package.json", language: "json", code: rootPackageSrc },
      ],
      tip: "No app may import a file from another app's folder. That rule is what keeps them independent.",
    },
    {
      title: "Set-up files, option A: Webpack",
      description:
        "Follow option A or option B, not both. A remote uses exposes to say what it shares. The layout uses remotes to say where to find it. shared with singleton gives the whole page one copy of React.",
      files: [
        { file: "products/webpack.config.js", language: "js", code: webpackProductsConfigSrc },
        { file: "products/package.json", language: "json", code: webpackProductsPackageSrc },
        { file: "products/index.html", language: "html", code: webpackProductsHtmlSrc },
        { file: "cart/webpack.config.js", language: "js", code: webpackCartConfigSrc },
        { file: "cart/package.json", language: "json", code: webpackCartPackageSrc },
        { file: "cart/index.html", language: "html", code: webpackCartHtmlSrc },
        { file: "layout/webpack.config.js", language: "js", code: webpackLayoutConfigSrc },
        { file: "layout/package.json", language: "json", code: webpackLayoutPackageSrc },
        { file: "layout/index.html", language: "html", code: webpackLayoutHtmlSrc },
      ],
      tip: "Read products/webpack.config.js first. The cart file is almost the same: only the name, port and exposed component change.",
    },
    {
      title: "Set-up files, option B: Vite",
      description:
        "The same three ideas (exposes, remotes, shared) with less configuration, because Vite already understands TypeScript, JSX and CSS Modules. Skip this step if you chose Webpack.",
      files: [
        { file: "products/vite.config.ts", language: "ts", code: viteProductsConfigSrc },
        { file: "products/package.json", language: "json", code: viteProductsPackageSrc },
        { file: "products/index.html", language: "html", code: viteProductsHtmlSrc },
        { file: "cart/vite.config.ts", language: "ts", code: viteCartConfigSrc },
        { file: "cart/package.json", language: "json", code: viteCartPackageSrc },
        { file: "cart/index.html", language: "html", code: viteCartHtmlSrc },
        { file: "layout/vite.config.ts", language: "ts", code: viteLayoutConfigSrc },
        { file: "layout/package.json", language: "json", code: viteLayoutPackageSrc },
        { file: "layout/index.html", language: "html", code: viteLayoutHtmlSrc },
      ],
      tip: "Want to switch later? Replace these three files in ALL three apps, delete node_modules and package-lock.json, and run npm run install:all. The src folders do not change.",
    },
    {
      title: "Add the files every app needs",
      description:
        "Both options continue here. These files are the same in products, cart and layout, so create them in each app. main.tsx only imports bootstrap.tsx: that short wait lets the apps agree on one shared React before any component runs.",
      files: [
        { file: "tsconfig.json", language: "json", code: tsconfigSrc },
        { file: "src/main.tsx", language: "tsx", code: mainSrc },
        { file: "src/bootstrap.tsx", language: "tsx", code: bootstrapSrc },
        { file: "src/css.d.ts", language: "ts", code: cssTypesSrc },
        { file: "src/index.css", language: "css", code: indexCssSrc },
      ],
      tip: "If you put the app directly in main.tsx, Webpack shows \"Shared module is not available for eager consumption\".",
    },
    {
      title: "Products: data and helper",
      description:
        "Start with the first remote. It owns its product data; no other app needs to know where the data comes from.",
      files: [
        { file: "products/src/types/product.ts", language: "ts", code: productTypeSrc },
        { file: "products/src/data/products.ts", language: "ts", code: productDataSrc },
        { file: "products/src/utils/formatPrice.ts", language: "ts", code: formatPriceSrc },
      ],
    },
    {
      title: "Products: card and list",
      description:
        "ProductList is the component we expose. It does not know about the cart: when the user clicks, it calls onAddToCart and its job is done.",
      files: [
        { file: "products/src/components/ProductCard/ProductCard.tsx", language: "tsx", code: productCardSrc },
        { file: "products/src/components/ProductCard/ProductCard.module.css", language: "css", code: productCardCssSrc },
        { file: "products/src/components/ProductList/ProductList.tsx", language: "tsx", code: productListSrc },
        { file: "products/src/components/ProductList/ProductList.module.css", language: "css", code: productListCssSrc },
      ],
      tip: "ProductList uses export default because React.lazy needs a default export.",
    },
    {
      title: "Products: run it alone",
      description:
        "App.tsx is a small page for the products team, so they can work without the layout. Run the command, then open http://localhost:3001.",
      command: "cd products\nnpm install\nnpm run dev",
      files: [
        { file: "products/src/App.tsx", language: "tsx", code: productsAppSrc },
        { file: "products/src/App.module.css", language: "css", code: productsAppCssSrc },
      ],
    },
    {
      title: "Cart: the second remote",
      description:
        "Cart shows the items it is given and reports every click through props. Copy formatPrice.ts from products into cart/src/utils: repeating one tiny helper is better than tying two apps together.",
      command: "cd cart\nnpm install\nnpm run dev",
      files: [
        { file: "cart/src/types/cart.ts", language: "ts", code: cartTypeSrc },
        { file: "cart/src/components/CartItemRow/CartItemRow.tsx", language: "tsx", code: cartItemRowSrc },
        { file: "cart/src/components/CartItemRow/CartItemRow.module.css", language: "css", code: cartItemRowCssSrc },
        { file: "cart/src/components/Cart/Cart.tsx", language: "tsx", code: cartSrc },
        { file: "cart/src/components/Cart/Cart.module.css", language: "css", code: cartCssSrc },
        { file: "cart/src/App.tsx", language: "tsx", code: cartAppSrc },
        { file: "cart/src/App.module.css", language: "css", code: cartAppCssSrc },
      ],
      tip: "Open http://localhost:3002 to see it alone with sample items.",
    },
    {
      title: "Layout: own the cart",
      description:
        "Products adds to the cart and Cart changes it, so the cart must live above both: in the layout. useCart holds it, and cartStorage saves it in the browser.",
      files: [
        { file: "layout/src/types/cart.ts", language: "ts", code: layoutTypeSrc },
        { file: "layout/src/services/cartStorage.ts", language: "ts", code: cartStorageSrc },
        { file: "layout/src/hooks/useCart.ts", language: "ts", code: useCartSrc },
      ],
    },
    {
      title: "Layout: header and safety net",
      description:
        "RemoteBoundary shows \"Loading\" while a remote downloads, and a friendly message if its server is down. One broken remote must never break the whole page.",
      files: [
        { file: "layout/src/components/Header/Header.tsx", language: "tsx", code: headerSrc },
        { file: "layout/src/components/Header/Header.module.css", language: "css", code: headerCssSrc },
        { file: "layout/src/components/RemoteBoundary/RemoteBoundary.tsx", language: "tsx", code: remoteBoundarySrc },
        { file: "layout/src/components/RemoteBoundary/RemoteBoundary.module.css", language: "css", code: remoteBoundaryCssSrc },
      ],
    },
    {
      title: "Layout: connect the remotes",
      description:
        "This is the key moment. import(\"products/ProductList\") looks like a normal import, but the browser downloads it from port 3001. remotes.d.ts tells TypeScript which props each remote accepts.",
      files: [
        { file: "layout/src/remotes.d.ts", language: "ts", code: remotesTypesSrc },
        { file: "layout/src/App.tsx", language: "tsx", code: layoutAppSrc },
        { file: "layout/src/App.module.css", language: "css", code: layoutAppCssSrc },
      ],
      tip: "remotes.d.ts is a promise written by hand. If a remote changes its props, update this file too.",
    },
    {
      title: "Run all three together",
      description:
        "Stop the apps you started alone (Ctrl + C), then run this in the micro-frontend folder. Open http://localhost:3000.",
      command: "npm install\nnpm run install:all\nnpm run dev",
      tip: "Open DevTools (F12) → Network and search for remoteEntry.js. You will see it arrive from port 3001, and from 3002 when you open the cart.",
    },
    {
      title: "Test every scenario",
      description:
        "Go through the scenarios in the HLD section. The best one: stop only the products app and refresh the layout. The header and the cart page still work.",
      tip: "\"Invalid hook call\" means two copies of React. Check that shared has singleton: true in all three configs.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "When you finish, you will have a small shop at localhost:3000 made of three separate apps. " +
      "Use a skill below (with Claude Code or GitHub Copilot) to build it in your own folder. Pick Webpack or Vite: the shop is the same.",
    screenshots: [
      {
        src: productsScreenshot,
        alt: "Micro Shop with six product cards, a search box and Cart (3) in the header",
        caption: "The layout (header) showing the products app.",
      },
      {
        src: cartScreenshot,
        alt: "Cart page with two items, quantity buttons and a total of ₹4,697",
        caption: "The cart app inside the same layout.",
      },
      {
        src: remoteDownScreenshot,
        alt: "Message saying Products is not available right now, with a Try again button",
        caption: "The products app is stopped: only its area shows a message.",
      },
    ],
    skill: [
      {
        label: "Set up with Webpack",
        name: "micro-frontend-react-webpack",
        description: "Builds the layout, products and cart apps with Webpack 5 and its built-in Module Federation, then checks every scenario. Can also switch a Vite version to Webpack.",
        content: webpackSkillSrc,
      },
      {
        label: "Set up with Vite",
        name: "micro-frontend-react-vite",
        description: "Builds the layout, products and cart apps with Vite and the Module Federation plugin, then checks every scenario. Can also switch a Webpack version to Vite.",
        content: viteSkillSrc,
      },
    ],
    nextSteps: [
      "Add a \"Clear cart\" button (hint: a new prop on Cart and a new function in useCart).",
      "Add a category filter to the products app. Notice that you don't touch the layout.",
      "Add a third remote called profile on port 3003, with its own page.",
      "Switch your project to the other build tool without changing anything in src.",
    ],
  },
};

export default reactMicroFrontendLesson;

import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/redux-toolkit/react.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/redux-toolkit-react/SKILL.md?raw";

// The walkthrough shows the exact code in demos/redux-toolkit/react.
import packageJsonSrc from "../../demos/redux-toolkit/react/package.json?raw";
import mainSrc from "../../demos/redux-toolkit/react/src/main.tsx?raw";
import appSrc from "../../demos/redux-toolkit/react/src/App.tsx?raw";
import indexCssSrc from "../../demos/redux-toolkit/react/src/index.css?raw";
import productTypeSrc from "../../demos/redux-toolkit/react/src/types/product.ts?raw";
import productApiSrc from "../../demos/redux-toolkit/react/src/services/productApi.ts?raw";
import queryClientSrc from "../../demos/redux-toolkit/react/src/queries/queryClient.ts?raw";
import productQueriesSrc from "../../demos/redux-toolkit/react/src/queries/productQueries.ts?raw";
import cartSliceSrc from "../../demos/redux-toolkit/react/src/store/cartSlice.ts?raw";
import productFiltersSliceSrc from "../../demos/redux-toolkit/react/src/store/productFiltersSlice.ts?raw";
import cartStorageSrc from "../../demos/redux-toolkit/react/src/store/cartStorage.ts?raw";
import storeSrc from "../../demos/redux-toolkit/react/src/store/store.ts?raw";
import storeHooksSrc from "../../demos/redux-toolkit/react/src/store/hooks.ts?raw";
import buttonSrc from "../../demos/redux-toolkit/react/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/redux-toolkit/react/src/components/Button/Button.module.css?raw";
import errorMessageSrc from "../../demos/redux-toolkit/react/src/components/ErrorMessage/ErrorMessage.tsx?raw";
import errorMessageCssSrc from "../../demos/redux-toolkit/react/src/components/ErrorMessage/ErrorMessage.module.css?raw";
import paginationSrc from "../../demos/redux-toolkit/react/src/components/Pagination/Pagination.tsx?raw";
import paginationCssSrc from "../../demos/redux-toolkit/react/src/components/Pagination/Pagination.module.css?raw";
import storeAppSrc from "../../demos/redux-toolkit/react/src/components/StoreApp/StoreApp.tsx?raw";
import storeAppCssSrc from "../../demos/redux-toolkit/react/src/components/StoreApp/StoreApp.module.css?raw";
import storeHeaderSrc from "../../demos/redux-toolkit/react/src/components/StoreHeader/StoreHeader.tsx?raw";
import storeHeaderCssSrc from "../../demos/redux-toolkit/react/src/components/StoreHeader/StoreHeader.module.css?raw";
import productSearchFormSrc from "../../demos/redux-toolkit/react/src/components/ProductSearchForm/ProductSearchForm.tsx?raw";
import productSearchFormCssSrc from "../../demos/redux-toolkit/react/src/components/ProductSearchForm/ProductSearchForm.module.css?raw";
import productListSrc from "../../demos/redux-toolkit/react/src/components/ProductList/ProductList.tsx?raw";
import productListCssSrc from "../../demos/redux-toolkit/react/src/components/ProductList/ProductList.module.css?raw";
import productCardSrc from "../../demos/redux-toolkit/react/src/components/ProductCard/ProductCard.tsx?raw";
import productCardCssSrc from "../../demos/redux-toolkit/react/src/components/ProductCard/ProductCard.module.css?raw";
import cartViewSrc from "../../demos/redux-toolkit/react/src/components/CartView/CartView.tsx?raw";
import cartViewCssSrc from "../../demos/redux-toolkit/react/src/components/CartView/CartView.module.css?raw";
import cartLineSrc from "../../demos/redux-toolkit/react/src/components/CartLine/CartLine.tsx?raw";
import cartLineCssSrc from "../../demos/redux-toolkit/react/src/components/CartLine/CartLine.module.css?raw";

const ENV = `VITE_API_URL=https://api.freeapi.app/api/v1`;

const SAMPLE_STATE = `{
  "cart": {
    "items": [
      { "productId": 1, "quantity": 2 },
      { "productId": 7, "quantity": 1 }
    ]
  },
  "productFilters": {
    "page": 1,
    "searchText": "phone"
  }
}`;

export const reactReduxToolkitLesson: Lesson = {
  title: "Redux Toolkit + TanStack Query in React",
  subtitle: "Build a Cart Store and learn which data belongs in which library.",

  // 1. What is it?
  whatIs: {
    summary:
      "A shop has two kinds of data. Products belong to the server: your app only has a copy. The cart belongs to the user: your app decides what is in it. " +
      "Redux Toolkit is made for data that many components share, like a cart. TanStack Query is made for data from a server. " +
      "In this lesson you use both in one app, each for its own job. The products come from FreeAPI, a free practice API by Hitesh Choudhary.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redux/redux-original.svg",
      alt: "Redux logo",
      caption: "Redux: one place for shared state",
    },
    overview: {
      src: overviewDiagram,
      alt: "Redux Toolkit + TanStack Query: React reads the cart and filters from Redux Toolkit, and products from FreeAPI through TanStack Query. Below: the steps to show products, search, add to cart and open the cart.",
    },
    terms: [
      { term: "Client state", meaning: "Data your app owns, like the cart or the current page number." },
      { term: "Server state", meaning: "Data a server owns, like products and prices. Your app has a copy that can get old." },
      { term: "Store", meaning: "The one object that holds all Redux state." },
      { term: "Slice", meaning: "One part of the store with its own actions, for example the cart." },
      { term: "Action", meaning: "A message that says what happened: \"a product was added to the cart\"." },
      { term: "Reducer", meaning: "The function that changes the state when an action arrives." },
      { term: "Dispatch", meaning: "Sending an action to the store." },
      { term: "Selector", meaning: "A function that reads one value from the store, for example the number of pieces in the cart." },
      { term: "Query key", meaning: "The name of server data in the TanStack Query cache. Our key contains the page and search from Redux." },
    ],
    problemStatement:
      "Build a small shop. The user can search products, turn pages and add products to a cart. The header, the product cards and the cart must always agree on the quantities. " +
      "The cart must survive a refresh, and it must show the current price from the server, not an old copy.",
    goals: [
      "Decide which data belongs in Redux, TanStack Query or useState",
      "Create slices, actions and selectors with Redux Toolkit",
      "Use typed useAppSelector and useAppDispatch hooks",
      "Connect both libraries: Redux values in a query key",
      "Load several products at once with useQueries",
      "Save part of the store in localStorage",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "React basics",
      why: "You need components, props, useState and lists.",
      link: "https://react.dev/learn",
    },
    {
      name: "TanStack Query basics (helpful)",
      why: "The Recipe Finder lesson explains query keys and caching slowly. Here we explain them only briefly.",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the dev server and installs packages.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "Redux DevTools (optional)",
      why: "A browser extension that shows every action and the state after it.",
      link: "https://github.com/reduxjs/redux-devtools",
    },
    {
      name: "FreeAPI is online",
      why: "The products come from it. Open this link: you should see JSON. If not, try again later, or see the note in Set-up.",
      link: "https://api.freeapi.app/api/v1/public/randomproducts?page=1&limit=1",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Follow where each piece of data comes from. User choices go to Redux. Products come from TanStack Query. " +
      "Play \"Search\" to see how a change in Redux makes TanStack Query load new data.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React components", icon: "⚛️" },
      { id: "redux", label: "Redux store", icon: "🟣" },
      { id: "query", label: "TanStack Query", icon: "🗃️" },
      { id: "api", label: "FreeAPI", icon: "☁️" },
    ],
    flows: [
      {
        name: "Show products",
        steps: [
          { from: "user", to: "ui", label: "User opens the store." },
          { from: "redux", to: "ui", label: "ProductList reads { page: 1, searchText: \"\" } from Redux." },
          { from: "ui", to: "query", label: "It calls useQuery with these values in the query key." },
          { from: "query", to: "api", label: "GET /public/randomproducts?page=1&limit=12" },
          { from: "api", to: "query", label: "200 OK. The page is saved in the cache." },
          { from: "query", to: "ui", label: "12 product cards appear." },
        ],
      },
      {
        name: "Search",
        steps: [
          { from: "user", to: "ui", label: "User types \"phone\" and clicks Search." },
          { from: "ui", to: "redux", label: "dispatch(searchTextChanged(\"phone\"))" },
          { from: "redux", to: "ui", label: "The reducer sets the text and goes back to page 1. ProductList renders again." },
          { from: "ui", to: "query", label: "The query key is different now, so this is new data." },
          { from: "query", to: "api", label: "GET /public/randomproducts?page=1&limit=12&query=phone" },
          { from: "query", to: "ui", label: "The matching products replace the old ones." },
        ],
      },
      {
        name: "Add to cart",
        steps: [
          { from: "user", to: "ui", label: "User clicks Add to cart." },
          { from: "ui", to: "redux", label: "dispatch(productAddedToCart({ productId: 1, stock: 94 }))" },
          { from: "redux", to: "redux", label: "The reducer adds { productId: 1, quantity: 1 }. The cart is saved in localStorage." },
          { from: "redux", to: "ui", label: "The header shows Cart (1), and the card shows its quantity." },
        ],
      },
      {
        name: "Open the cart",
        steps: [
          { from: "user", to: "ui", label: "User clicks Cart." },
          { from: "redux", to: "ui", label: "CartView reads the ids and quantities from Redux." },
          { from: "ui", to: "query", label: "useQueries asks for each product by its id." },
          { from: "query", to: "api", label: "GET /public/randomproducts/1" },
          { from: "query", to: "ui", label: "Titles and prices arrive, and the total is calculated." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Before you write state, ask one question: who owns this data? If the server owns it, use TanStack Query. " +
      "If the user chose it and several components need it, use Redux. If only one component needs it, use useState.",
    layersTitle: "Who holds what?",
    layers: [
      {
        name: "useState: one component",
        description: "Nobody else needs these values.",
        items: ["Text being typed", "Is the cart open?"],
      },
      {
        name: "Redux Toolkit: shared user choices",
        description: "Many components read them, and only actions change them.",
        items: ["cartSlice", "productFiltersSlice"],
      },
      {
        name: "TanStack Query: server data",
        description: "Gets products, keeps them in a cache and retries when a request fails.",
        items: ["productQueries.ts", "queryClient.ts"],
      },
      {
        name: "Outside the app",
        description: "FreeAPI has the products. localStorage keeps the cart between visits.",
        items: ["FreeAPI", "localStorage (cart-store-items)"],
      },
    ],
    scenarios: [
      {
        title: "Everything agrees",
        given: "The cart is empty.",
        steps: ["Add the same product twice"],
        result: "The header shows \"Cart (2)\" and the card shows \"Add one more (2)\". Both read the same Redux value.",
      },
      {
        title: "Refresh the page",
        given: "Three pieces are in the cart.",
        steps: ["Press F5"],
        result: "The header still shows \"Cart (3)\". The page and search start again, because we only save the cart.",
      },
      {
        title: "Not more than the stock",
        given: "A product has 2 pieces in stock.",
        steps: ["Add it three times"],
        result: "The cart has 2. The button says \"No more in stock\".",
      },
      {
        title: "Go to the cart and back",
        given: "You searched \"phone\".",
        steps: ["Open the cart", "Click Back to products"],
        result: "The search is still there, because it is in Redux. Within one minute there is no new request either.",
      },
      {
        title: "Search from page 5",
        given: "You are on page 5.",
        steps: ["Search for \"phone\""],
        result: "You see page 1. The reducer changes both values in one action, so no component can forget it.",
      },
      {
        title: "The API is down",
        given: "FreeAPI doesn't answer, and the cart has products.",
        steps: ["Open the cart"],
        result: "You see an error and Try again. The quantities are still there, and the total shows \"…\" instead of a wrong number.",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The components are on the left. Redux is in the top row and TanStack Query in the bottom row. " +
      "Notice that there is no arrow between the two: only components connect them.",
    classDiagram: {
      classes: [
        {
          id: "header",
          name: "StoreHeader",
          stereotype: "component",
          attributes: ["+ isCartOpen: boolean"],
          methods: ["+ onToggleCart(): void"],
          col: 0,
          row: 0,
        },
        {
          id: "card",
          name: "ProductCard",
          stereotype: "component",
          attributes: ["+ product: Product"],
          methods: [],
          col: 0,
          row: 1,
        },
        {
          id: "list",
          name: "ProductList",
          stereotype: "component",
          attributes: [],
          methods: ["- prefetchNextPage(): void"],
          col: 1,
          row: 1,
        },
        {
          id: "cartView",
          name: "CartView",
          stereotype: "component",
          attributes: ["- totalPrice: number"],
          methods: [],
          col: 1,
          row: 2,
        },
        {
          id: "cart",
          name: "cartSlice",
          stereotype: "Redux slice",
          attributes: ["items: CartItem[]"],
          methods: [
            "+ productAddedToCart({ productId, stock })",
            "+ productQuantityDecreased(productId)",
            "+ productRemovedFromCart(productId)",
            "+ cartCleared()",
          ],
          col: 2,
          row: 0,
        },
        {
          id: "filters",
          name: "productFiltersSlice",
          stereotype: "Redux slice",
          attributes: ["page: number", "searchText: string"],
          methods: ["+ searchTextChanged(text)", "+ pageChanged(page)"],
          col: 2,
          row: 1,
        },
        {
          id: "queries",
          name: "productQueries",
          stereotype: "module",
          attributes: [],
          methods: ["+ productPageQueryOptions(page, searchText)", "+ productByIdQueryOptions(productId)"],
          col: 2,
          row: 2,
        },
        {
          id: "store",
          name: "store",
          stereotype: "Redux store",
          attributes: ["cart", "productFilters"],
          methods: ["+ dispatch(action)", "+ getState(): RootState"],
          col: 3,
          row: 0,
        },
        {
          id: "storage",
          name: "cartStorage",
          stereotype: "module",
          attributes: ["- STORAGE_KEY = \"cart-store-items\""],
          methods: ["+ loadCartItemsFromStorage()", "+ saveCartItemsToStorage(items)"],
          col: 3,
          row: 1,
        },
        {
          id: "api",
          name: "productApi",
          stereotype: "service",
          attributes: ["- API_URL: string"],
          methods: ["+ fetchProductPage(page, searchText, signal)", "+ fetchProductById(productId, signal)"],
          col: 3,
          row: 2,
        },
      ],
      relations: [
        { from: "header", to: "cart", kind: "uses", label: "piece count" },
        { from: "card", to: "cart", kind: "uses", label: "adds" },
        { from: "list", to: "card", kind: "uses", label: "renders" },
        { from: "list", to: "filters", kind: "uses", label: "page, search" },
        { from: "list", to: "queries", kind: "uses", label: "useQuery" },
        { from: "cartView", to: "cart", kind: "uses", label: "items" },
        { from: "cartView", to: "queries", kind: "uses", label: "useQueries" },
        { from: "store", to: "cart", kind: "has", label: "reducer" },
        { from: "store", to: "filters", kind: "has", label: "reducer" },
        { from: "store", to: "storage", kind: "uses", label: "load / save" },
        { from: "queries", to: "api", kind: "uses", label: "queryFn" },
      ],
    },
    sequences: [
      {
        name: "Add to cart",
        participants: [
          { id: "card", label: "ProductCard" },
          { id: "store", label: "Redux store" },
          { id: "slice", label: "cartSlice" },
          { id: "storage", label: "cartStorage" },
          { id: "header", label: "StoreHeader" },
        ],
        messages: [
          { from: "card", to: "store", label: "dispatch(productAddedToCart({ productId, stock }))" },
          { from: "store", to: "slice", label: "run the reducer" },
          { from: "slice", to: "store", label: "new items", reply: true },
          { from: "store", to: "storage", label: "saveCartItemsToStorage(items)" },
          { from: "store", to: "header", label: "selectCartPieceCount → 1", reply: true },
          { from: "store", to: "card", label: "selectQuantityInCart → 1", reply: true },
        ],
      },
      {
        name: "Search",
        participants: [
          { id: "form", label: "ProductSearchForm" },
          { id: "store", label: "Redux store" },
          { id: "list", label: "ProductList" },
          { id: "query", label: "TanStack Query" },
          { id: "api", label: "productApi" },
        ],
        messages: [
          { from: "form", to: "store", label: "dispatch(searchTextChanged(\"phone\"))" },
          { from: "store", to: "list", label: "{ page: 1, searchText: \"phone\" }", reply: true },
          { from: "list", to: "query", label: "useQuery(productPageQueryOptions(1, \"phone\"))" },
          { from: "query", to: "api", label: "fetchProductPage(1, \"phone\", signal)" },
          { from: "api", to: "query", label: "ProductPage", reply: true },
          { from: "query", to: "list", label: "data → render", reply: true },
        ],
      },
      {
        name: "Open the cart",
        participants: [
          { id: "cart", label: "CartView" },
          { id: "store", label: "Redux store" },
          { id: "query", label: "TanStack Query" },
          { id: "api", label: "productApi" },
        ],
        messages: [
          { from: "cart", to: "store", label: "useAppSelector(selectCartItems)" },
          { from: "store", to: "cart", label: "[{ productId: 1, quantity: 2 }]", reply: true },
          { from: "cart", to: "query", label: "useQueries(productByIdQueryOptions(1))" },
          { from: "query", to: "api", label: "fetchProductById(1, signal)" },
          { from: "api", to: "query", label: "Product", reply: true },
          { from: "query", to: "cart", label: "title, price, stock", reply: true },
          { from: "cart", to: "cart", label: "total = quantity × price" },
        ],
      },
    ],
    decisions: [
      { principle: "One owner for each piece of data", how: "Products are only in TanStack Query. If you also saved them in Redux, you would have two copies, and one of them would get old." },
      { principle: "Save ids, not objects", how: "The cart keeps productId and quantity. The price is read from the server each time, so an old price is never saved." },
      { principle: "Actions say what happened", how: "productAddedToCart is clear in the DevTools. A name like setCart doesn't tell you why the cart changed." },
      { principle: "Rules live in the reducer", how: "The stock limit and \"a new search starts at page 1\" are in the slices, so every component follows them." },
      { principle: "Select the smallest value", how: "ProductCard selects only its own quantity. When another product changes, this card doesn't render again." },
      { principle: "Keep reducers pure", how: "A reducer only calculates the new state. Saving to localStorage happens in store.subscribe." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the Vite dev server", link: "https://nodejs.org" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
      { name: "Redux DevTools (optional)", version: "latest", why: "See each action in the browser", link: "https://github.com/reduxjs/redux-devtools" },
    ],
    dependencies: [
      { name: "@reduxjs/toolkit", kind: "dependency", why: "The store, slices and actions" },
      { name: "react-redux", kind: "dependency", why: "Connects React components to the store" },
      { name: "@tanstack/react-query", kind: "dependency", why: "Gets and caches the products" },
      { name: "@tanstack/react-query-devtools", kind: "devDependency", why: "Shows the query cache in the browser" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Included in the Vite template" },
    ],
    commands: [
      { label: "Create the project", command: "npm create vite@latest cart-store -- --template react-ts\ncd cart-store\nnpm install" },
      { label: "Install Redux Toolkit and TanStack Query", command: "npm install @reduxjs/toolkit react-redux @tanstack/react-query" },
      { label: "Install the devtools", command: "npm install -D @tanstack/react-query-devtools" },
      { label: "Start the dev server", command: "npm run dev" },
    ],
    note:
      "FreeAPI is a free service, so it can be offline sometimes. Its code is open source (github.com/hiteshchoudhary/apihub): " +
      "you can run your own copy and put its address in VITE_API_URL.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description: "Delete src/App.css and src/assets. Then create one folder for each job: store/ for Redux, queries/ for TanStack Query, services/ for fetch.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `cart-store/
├── .env                            # The API address
├── package.json
└── src/
    ├── types/product.ts
    ├── services/productApi.ts      # fetch + errors
    ├── queries/                    # SERVER data
    │   ├── queryClient.ts
    │   └── productQueries.ts
    ├── store/                      # USER choices
    │   ├── cartSlice.ts
    │   ├── productFiltersSlice.ts
    │   ├── cartStorage.ts
    │   ├── store.ts
    │   └── hooks.ts
    ├── components/
    │   ├── Button/  ErrorMessage/  Pagination/
    │   ├── StoreApp/  StoreHeader/
    │   ├── ProductSearchForm/  ProductList/  ProductCard/
    │   └── CartView/  CartLine/
    ├── App.tsx
    ├── index.css
    └── main.tsx`,
        },
        { file: "package.json", language: "json", code: packageJsonSrc },
        { file: ".env", language: "ini", code: ENV },
      ],
    },
    {
      title: "Plan the state",
      description:
        "This is everything we keep in Redux. There is no title, price or loading flag in it: those belong to TanStack Query.",
      files: [{ file: "The Redux state after a search and three clicks", language: "json", code: SAMPLE_STATE }],
      tip: "Before you add something to Redux, ask: does the server own it? If yes, don't.",
    },
    {
      title: "Get the products from FreeAPI",
      description:
        "productApi.ts is the only file that calls fetch. It takes the useful part out of FreeAPI's answer and throws an error when the status is not OK.",
      files: [
        { file: "src/types/product.ts", language: "ts", code: productTypeSrc },
        { file: "src/services/productApi.ts", language: "ts", code: productApiSrc },
      ],
    },
    {
      title: "Describe the queries",
      description:
        "There are two queries: one page of products, and one product by id. The page and the search text are part of the key, so each combination has its own place in the cache.",
      files: [
        { file: "src/queries/queryClient.ts", language: "ts", code: queryClientSrc },
        { file: "src/queries/productQueries.ts", language: "ts", code: productQueriesSrc },
      ],
    },
    {
      title: "Create the cart slice",
      description:
        "createSlice makes the reducer and the actions together. state.items.push() looks like it changes the state, which is normally forbidden in Redux. " +
        "Redux Toolkit uses Immer, which makes a safe new copy for you.",
      files: [
        { file: "src/store/cartSlice.ts", language: "ts", code: cartSliceSrc },
      ],
      tip: "This works only inside createSlice. In a component, never change a value that you got from the store.",
    },
    {
      title: "Create the filters slice",
      description: "A new search changes two values: the text and the page. Doing both in one action means nobody can forget to go back to page 1.",
      files: [
        { file: "src/store/productFiltersSlice.ts", language: "ts", code: productFiltersSliceSrc },
      ],
    },
    {
      title: "Build the store and save the cart",
      description:
        "configureStore joins the slices and turns on the Redux DevTools. preloadedState fills the cart with the saved items. " +
        "store.subscribe runs after every action, so we check that the cart really changed before saving.",
      files: [
        { file: "src/store/cartStorage.ts", language: "ts", code: cartStorageSrc },
        { file: "src/store/store.ts", language: "ts", code: storeSrc },
        { file: "src/store/hooks.ts", language: "ts", code: storeHooksSrc },
      ],
      tip: "Always use useAppSelector and useAppDispatch. They know your types, so the editor can complete names and find mistakes.",
    },
    {
      title: "Give both libraries to the app",
      description: "Each library has its own provider. The order doesn't matter here, because they don't use each other.",
      files: [
        { file: "src/main.tsx", language: "tsx", code: mainSrc },
        { file: "src/App.tsx", language: "tsx", code: appSrc },
        { file: "src/index.css", language: "css", code: indexCssSrc },
      ],
    },
    {
      title: "Build the small components",
      description: "Button, ErrorMessage and Pagination only get props. They know nothing about Redux or TanStack Query, so you can use them in any project.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "src/components/ErrorMessage/ErrorMessage.tsx", language: "tsx", code: errorMessageSrc },
        { file: "src/components/ErrorMessage/ErrorMessage.module.css", language: "css", code: errorMessageCssSrc },
        { file: "src/components/Pagination/Pagination.tsx", language: "tsx", code: paginationSrc },
        { file: "src/components/Pagination/Pagination.module.css", language: "css", code: paginationCssSrc },
      ],
    },
    {
      title: "Connect the two libraries",
      description:
        "This is the most important step. ProductList reads the page and search from Redux and gives them to useQuery. " +
        "When an action changes them, the query key changes and TanStack Query loads the right products. You don't need useEffect.",
      files: [
        { file: "src/components/ProductSearchForm/ProductSearchForm.tsx", language: "tsx", code: productSearchFormSrc },
        { file: "src/components/ProductSearchForm/ProductSearchForm.module.css", language: "css", code: productSearchFormCssSrc },
        { file: "src/components/ProductList/ProductList.tsx", language: "tsx", code: productListSrc },
        { file: "src/components/ProductList/ProductList.module.css", language: "css", code: productListCssSrc },
      ],
    },
    {
      title: "Add products to the cart",
      description: "ProductCard gets the product from its parent and the quantity from Redux. The header reads the total count. They never talk to each other, and they always agree.",
      files: [
        { file: "src/components/ProductCard/ProductCard.tsx", language: "tsx", code: productCardSrc },
        { file: "src/components/ProductCard/ProductCard.module.css", language: "css", code: productCardCssSrc },
        { file: "src/components/StoreHeader/StoreHeader.tsx", language: "tsx", code: storeHeaderSrc },
        { file: "src/components/StoreHeader/StoreHeader.module.css", language: "css", code: storeHeaderCssSrc },
      ],
    },
    {
      title: "Show the cart",
      description:
        "CartView combines both worlds: quantities from Redux, titles and prices from TanStack Query. useQueries runs one query for each product in the cart.",
      files: [
        { file: "src/components/CartView/CartView.tsx", language: "tsx", code: cartViewSrc },
        { file: "src/components/CartView/CartView.module.css", language: "css", code: cartViewCssSrc },
        { file: "src/components/CartLine/CartLine.tsx", language: "tsx", code: cartLineSrc },
        { file: "src/components/CartLine/CartLine.module.css", language: "css", code: cartLineCssSrc },
      ],
      tip: "The total shows \"…\" until every price is known. A missing price is better than a wrong total.",
    },
    {
      title: "Put it together and test",
      description:
        "StoreApp switches between the products and the cart. Only StoreApp needs to know which one is open, so useState is enough. " +
        "Run the app and try each scenario from the HLD section. Open the Redux DevTools and watch the actions.",
      files: [
        { file: "src/components/StoreApp/StoreApp.tsx", language: "tsx", code: storeAppSrc },
        { file: "src/components/StoreApp/StoreApp.module.css", language: "css", code: storeAppCssSrc },
      ],
      command: "npm run dev",
      tip: "Do you see \"Cannot reach FreeAPI\"? Open the API link from Prerequisites in a new tab. If it doesn't load there either, the API is offline and your code is probably fine.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "When you finish, you have a shop with search, pages and a cart that survives a refresh. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the same app in your own folder.",
    screenshots: [],
    skill: {
      name: "redux-toolkit-react",
      description: "Creates the React + TypeScript project, builds the cart with Redux Toolkit and the product list with TanStack Query, and checks every scenario.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a favourites slice: a heart on each card, and the number of favourites in the header.",
      "Open the cart faster: when a product is added, put it in the cache with queryClient.setQueryData.",
      "Save the search text too, so it survives a refresh. Which file do you change?",
      "Add an \"Undo\" button that brings back the last removed product.",
    ],
  },
};

export default reactReduxToolkitLesson;

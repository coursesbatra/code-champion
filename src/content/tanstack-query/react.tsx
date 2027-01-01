import type { Lesson } from "../../types/lesson";

// The whole project on one page.
import overviewDiagram from "../../assets/diagrams/tanstack-query/overview.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/tanstack-query-react/SKILL.md?raw";

// The walkthrough shows the exact code in demos/tanstack-query/react.
import packageJsonSrc from "../../demos/tanstack-query/react/package.json?raw";
import mainSrc from "../../demos/tanstack-query/react/src/main.tsx?raw";
import appSrc from "../../demos/tanstack-query/react/src/App.tsx?raw";
import indexCssSrc from "../../demos/tanstack-query/react/src/index.css?raw";
import mealTypeSrc from "../../demos/tanstack-query/react/src/types/meal.ts?raw";
import mealApiSrc from "../../demos/tanstack-query/react/src/services/mealApi.ts?raw";
import queryClientSrc from "../../demos/tanstack-query/react/src/queries/queryClient.ts?raw";
import mealQueriesSrc from "../../demos/tanstack-query/react/src/queries/mealQueries.ts?raw";
import buttonSrc from "../../demos/tanstack-query/react/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/tanstack-query/react/src/components/Button/Button.module.css?raw";
import errorMessageSrc from "../../demos/tanstack-query/react/src/components/ErrorMessage/ErrorMessage.tsx?raw";
import errorMessageCssSrc from "../../demos/tanstack-query/react/src/components/ErrorMessage/ErrorMessage.module.css?raw";
import searchFormSrc from "../../demos/tanstack-query/react/src/components/MealSearchForm/MealSearchForm.tsx?raw";
import searchFormCssSrc from "../../demos/tanstack-query/react/src/components/MealSearchForm/MealSearchForm.module.css?raw";
import mealGridSrc from "../../demos/tanstack-query/react/src/components/MealGrid/MealGrid.tsx?raw";
import mealGridCssSrc from "../../demos/tanstack-query/react/src/components/MealGrid/MealGrid.module.css?raw";
import paginationSrc from "../../demos/tanstack-query/react/src/components/Pagination/Pagination.tsx?raw";
import paginationCssSrc from "../../demos/tanstack-query/react/src/components/Pagination/Pagination.module.css?raw";
import mealDetailsSrc from "../../demos/tanstack-query/react/src/components/MealDetails/MealDetails.tsx?raw";
import mealDetailsCssSrc from "../../demos/tanstack-query/react/src/components/MealDetails/MealDetails.module.css?raw";
import recipeAppSrc from "../../demos/tanstack-query/react/src/components/RecipeApp/RecipeApp.tsx?raw";
import recipeAppCssSrc from "../../demos/tanstack-query/react/src/components/RecipeApp/RecipeApp.module.css?raw";

const ENV = `VITE_API_URL=https://api.freeapi.app/api/v1`;

const SAMPLE_RESPONSE = `{
  "statusCode": 200,
  "data": {
    "page": 1,
    "limit": 12,
    "totalPages": 25,
    "previousPage": false,
    "nextPage": true,
    "totalItems": 293,
    "currentPageItems": 12,
    "data": [
      {
        "id": 1,
        "strMeal": "Dal fry",
        "strCategory": "Vegetarian",
        "strArea": "Indian",
        "strMealThumb": "https://www.themealdb.com/images/media/meals/wuxrtu1483564410.jpg"
      }
    ]
  },
  "message": "Meals fetched successfully",
  "success": true
}`;

export const reactTanstackQueryLesson: Lesson = {
  title: "API Calling in React with TanStack Query",
  subtitle: "Build a Recipe Finder on a real public API, with caching, pages and error handling.",

  // 1. What is it?
  whatIs: {
    summary:
      "Most React apps show data that lives on a server. You have to fetch it, show a loading text, handle errors, and avoid asking for the same thing twice. " +
      "TanStack Query (it used to be called React Query) does this work for you. " +
      "In this lesson you build a Recipe Finder that gets its meals from FreeAPI, a free practice API by Hitesh Choudhary. " +
      "You don't need a backend or an API key.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
      alt: "React logo",
      caption: "React + TanStack Query",
    },
    overview: {
      src: overviewDiagram,
      alt: "Diagram of the project: React components call useQuery, TanStack Query answers from its cache or sends a request to FreeAPI.",
      caption: "The whole project on one page. Click to open it full size.",
    },
    terms: [
      { term: "API", meaning: "A URL that answers with data, here as JSON." },
      { term: "FreeAPI", meaning: "A free, open-source API for practice, made by Hitesh Choudhary. We use its meals." },
      { term: "Server state", meaning: "Data that belongs to a server, like the meals. Your app only has a copy of it." },
      { term: "Query", meaning: "One request for data, managed by TanStack Query." },
      { term: "Query key", meaning: "The name of the data in the cache. A different key means different data." },
      { term: "Query function", meaning: "The function that gets the data. It returns a promise or throws an error." },
      { term: "staleTime", meaning: "How long cached data counts as fresh. Fresh data is used without a new request." },
      { term: "Prefetching", meaning: "Loading data before the user asks for it." },
    ],
    problemStatement:
      "Build an app to find recipes. It shows meals in pages, lets you search by name, and opens the full recipe. " +
      "Going back to a page you have just seen must not send a new request, and if the API fails, the user must see a clear message and a way to try again.",
    goals: [
      "Call a real API with fetch and handle its errors correctly",
      "Get data in a component with useQuery, without useEffect",
      "Choose good query keys and understand when a request is sent",
      "Build pages and search that don't flicker",
      "Load the next page early with prefetchQuery",
      "Look inside the cache with the TanStack Query devtools",
    ],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "React basics",
      why: "You need components, props and useState. Do the React CRUD lesson first if these are new.",
      link: "https://react.dev/learn",
    },
    {
      name: "Promises and async / await",
      why: "An API answer takes time. fetch returns a promise.",
      link: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the dev server and installs packages.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "FreeAPI is online",
      why: "The app needs it. Open this link: you should see JSON. If not, try again later, or see the note in Set-up.",
      link: "https://api.freeapi.app/api/v1/public/meals?page=1&limit=1",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Your component never calls fetch. It asks TanStack Query for a key, and TanStack Query decides: use the cache, or ask the API. " +
      "Play \"First load\" and then \"Back to page 1\".",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "RecipeApp", icon: "⚛️" },
      { id: "query", label: "TanStack Query", icon: "🗃️" },
      { id: "service", label: "mealApi.ts", icon: "📡" },
      { id: "api", label: "FreeAPI", icon: "☁️" },
    ],
    flows: [
      {
        name: "First load",
        steps: [
          { from: "user", to: "ui", label: "User opens the app." },
          { from: "ui", to: "query", label: "useQuery asks for page 1. The cache is empty, so isPending is true and \"Loading recipes…\" shows." },
          { from: "query", to: "service", label: "TanStack Query calls fetchMealPage(1, \"\")." },
          { from: "service", to: "api", label: "GET /public/meals?page=1&limit=12" },
          { from: "api", to: "service", label: "200 OK with { statusCode, data, message, success }." },
          { from: "service", to: "query", label: "mealApi returns only the data part. It is saved under its key." },
          { from: "query", to: "ui", label: "RecipeApp renders again with the 12 meals." },
        ],
      },
      {
        name: "Next page",
        steps: [
          { from: "user", to: "ui", label: "User moves the mouse over Next." },
          { from: "ui", to: "query", label: "prefetchNextPage() asks for page 2 early." },
          { from: "service", to: "api", label: "GET /public/meals?page=2&limit=12" },
          { from: "api", to: "query", label: "Page 2 is saved in the cache." },
          { from: "user", to: "ui", label: "User clicks Next." },
          { from: "query", to: "ui", label: "Page 2 is already in the cache, so it shows at once." },
        ],
      },
      {
        name: "Back to page 1",
        steps: [
          { from: "user", to: "ui", label: "User clicks Previous within one minute." },
          { from: "ui", to: "query", label: "useQuery asks for page 1 again." },
          { from: "query", to: "ui", label: "The data is still fresh. No request is sent." },
        ],
      },
      {
        name: "Search",
        steps: [
          { from: "user", to: "ui", label: "User types \"chicken\" and clicks Search." },
          { from: "ui", to: "query", label: "searchText changes, so the query key changes." },
          { from: "service", to: "api", label: "GET /public/meals?page=1&limit=12&query=chicken" },
          { from: "query", to: "ui", label: "The old meals stay on screen until the new ones are here." },
        ],
      },
      {
        name: "API is down",
        steps: [
          { from: "ui", to: "query", label: "useQuery asks for page 1." },
          { from: "service", to: "api", label: "The request fails." },
          { from: "query", to: "service", label: "TanStack Query tries 2 more times, and waits a little before each try." },
          { from: "query", to: "ui", label: "isError is true. ErrorMessage shows the message and \"Try again\"." },
          { from: "user", to: "ui", label: "User clicks Try again, which calls refetch()." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "There are two kinds of state, and they live in different places. What the user chose (page, search, open recipe) is in useState. " +
      "What the server sent (the meals) is in TanStack Query.",
    layers: [
      {
        name: "UI: components",
        description: "Show data and react to clicks. They don't know any URL.",
        items: ["RecipeApp", "MealSearchForm", "MealGrid", "Pagination", "MealDetails", "ErrorMessage"],
      },
      {
        name: "Queries: TanStack Query",
        description: "Cache, retries, and the key for each piece of data.",
        items: ["queryClient.ts", "mealQueries.ts"],
      },
      {
        name: "Service: mealApi.ts",
        description: "The only file that calls fetch. Turns bad answers into errors.",
        items: ["fetchMealPage", "fetchMealRecipe", "ApiError"],
      },
      {
        name: "FreeAPI",
        description: "The public API on the internet. We only read from it.",
        items: ["GET /public/meals", "GET /public/meals/:id"],
      },
    ],
    scenarios: [
      {
        title: "Go back to a page",
        given: "You opened page 1 and then page 2.",
        steps: ["Open DevTools → Network", "Click Previous within one minute"],
        result: "Page 1 shows at once and no new request appears.",
      },
      {
        title: "Cached data gets old",
        given: "Page 1 was loaded more than one minute ago, and you are on page 2.",
        steps: ["Click Previous"],
        result: "The old page 1 shows at once, and a new request updates it in the background.",
      },
      {
        title: "Nothing found",
        given: "The app is open.",
        steps: ["Search for \"zzzz\""],
        result: "\"No meals found. Try another word.\" An empty list is not an error.",
      },
      {
        title: "Search from page 5",
        given: "You are on page 5 of all meals.",
        steps: ["Search for \"chicken\""],
        result: "The results start at page 1. Without the reset you could land on a page that doesn't exist.",
      },
      {
        title: "Open the same recipe twice",
        given: "You opened \"Dal fry\" and went back.",
        steps: ["Open \"Dal fry\" again within one minute"],
        result: "The recipe shows with no loading text. Your page and search are kept when you go back.",
      },
      {
        title: "The API doesn't answer",
        given: "Put a wrong address in VITE_API_URL and restart the dev server.",
        steps: ["Open the app and wait a few seconds"],
        result: "After the retries you see \"Cannot reach FreeAPI…\" and a Try again button.",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The class diagram shows who uses whom. Follow one line from left to right: RecipeApp → mealQueries → mealApi. " +
      "The sequence diagrams show what happens for a first load, for cached data, and for an error.",
    classDiagram: {
      classes: [
        {
          id: "details",
          name: "MealDetails",
          stereotype: "component",
          attributes: ["+ mealId: number"],
          methods: ["+ onBack(): void", "- getIngredientLines(recipe): string[]"],
          col: 0,
          row: 0,
        },
        {
          id: "grid",
          name: "MealGrid",
          stereotype: "component",
          attributes: ["+ meals: MealSummary[]"],
          methods: ["+ onSelectMeal(mealId): void"],
          col: 0,
          row: 1,
        },
        {
          id: "pagination",
          name: "Pagination",
          stereotype: "component",
          attributes: ["+ page: number", "+ totalPages: number", "+ hasNextPage: boolean"],
          methods: ["+ onPageChange(page): void", "+ onNextPageHover(): void"],
          col: 0,
          row: 2,
        },
        {
          id: "app",
          name: "RecipeApp",
          stereotype: "component",
          attributes: ["- page: number  (state)", "- searchText: string  (state)", "- selectedMealId: number | null  (state)"],
          methods: ["- searchMeals(newSearchText): void", "- prefetchNextPage(): void"],
          col: 1,
          row: 1,
        },
        {
          id: "queries",
          name: "mealQueries",
          stereotype: "module",
          attributes: [],
          methods: ["+ mealPageQueryOptions(page, searchText)", "+ mealRecipeQueryOptions(mealId)"],
          col: 2,
          row: 0,
        },
        {
          id: "client",
          name: "queryClient",
          stereotype: "QueryClient",
          attributes: ["staleTime: 1 minute"],
          methods: ["- shouldRetryRequest(failureCount, error)", "+ prefetchQuery(options)"],
          col: 2,
          row: 1,
        },
        {
          id: "api",
          name: "mealApi",
          stereotype: "service",
          attributes: ["- API_URL: string", "- MEALS_PER_PAGE = 12"],
          methods: [
            "- fetchFromFreeApi<T>(path, signal): Promise<T>",
            "+ fetchMealPage(page, searchText, signal)",
            "+ fetchMealRecipe(mealId, signal)",
          ],
          col: 3,
          row: 0,
        },
        {
          id: "error",
          name: "ApiError",
          stereotype: "class extends Error",
          attributes: ["+ status: number", "+ message: string"],
          methods: [],
          col: 3,
          row: 1,
        },
      ],
      relations: [
        { from: "app", to: "details", kind: "uses", label: "renders" },
        { from: "app", to: "grid", kind: "uses", label: "renders" },
        { from: "app", to: "pagination", kind: "uses", label: "renders" },
        { from: "app", to: "queries", kind: "uses", label: "useQuery" },
        { from: "details", to: "queries", kind: "uses", label: "useQuery" },
        { from: "app", to: "client", kind: "uses", label: "prefetchQuery" },
        { from: "queries", to: "api", kind: "uses", label: "queryFn" },
        { from: "api", to: "error", kind: "uses", label: "throws" },
        { from: "client", to: "error", kind: "uses", label: "reads status" },
      ],
    },
    sequences: [
      {
        name: "First load",
        participants: [
          { id: "app", label: "RecipeApp" },
          { id: "query", label: "TanStack Query" },
          { id: "api", label: "mealApi" },
          { id: "free", label: "FreeAPI" },
        ],
        messages: [
          { from: "app", to: "query", label: "useQuery(mealPageQueryOptions(1, \"\"))" },
          { from: "query", to: "app", label: "isPending: true", reply: true },
          { from: "query", to: "api", label: "fetchMealPage(1, \"\", signal)" },
          { from: "api", to: "free", label: "GET /public/meals?page=1&limit=12&inc=…" },
          { from: "free", to: "api", label: "200 { statusCode, data, … }", reply: true },
          { from: "api", to: "query", label: "MealPage", reply: true },
          { from: "query", to: "query", label: "save under the query key" },
          { from: "query", to: "app", label: "data: MealPage → render", reply: true },
        ],
      },
      {
        name: "Prefetch, then click Next",
        participants: [
          { id: "user", label: "User" },
          { id: "app", label: "RecipeApp" },
          { id: "query", label: "TanStack Query" },
          { id: "api", label: "mealApi" },
        ],
        messages: [
          { from: "user", to: "app", label: "points at Next" },
          { from: "app", to: "query", label: "prefetchQuery(mealPageQueryOptions(2, \"\"))" },
          { from: "query", to: "api", label: "fetchMealPage(2, \"\", signal)" },
          { from: "api", to: "query", label: "MealPage", reply: true },
          { from: "user", to: "app", label: "clicks Next → setPage(2)" },
          { from: "app", to: "query", label: "useQuery(mealPageQueryOptions(2, \"\"))" },
          { from: "query", to: "app", label: "data from the cache, no request", reply: true },
        ],
      },
      {
        name: "Recipe not found (404)",
        participants: [
          { id: "details", label: "MealDetails" },
          { id: "query", label: "TanStack Query" },
          { id: "api", label: "mealApi" },
          { id: "free", label: "FreeAPI" },
        ],
        messages: [
          { from: "details", to: "query", label: "useQuery(mealRecipeQueryOptions(99999))" },
          { from: "query", to: "api", label: "fetchMealRecipe(99999, signal)" },
          { from: "api", to: "free", label: "GET /public/meals/99999" },
          { from: "free", to: "api", label: "404 { message: \"Meal does not exist.\" }", reply: true },
          { from: "api", to: "query", label: "throw ApiError(404, message)" },
          { from: "query", to: "query", label: "shouldRetryRequest() → false" },
          { from: "query", to: "details", label: "isError: true → ErrorMessage", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Separate server state and UI state", how: "The meals are only in TanStack Query. Copying them into useState would give you two versions that can differ." },
      { principle: "One definition per query", how: "mealQueries.ts pairs each key with its fetch function. useQuery and prefetchQuery use the same definition, so the keys always match." },
      { principle: "The key holds everything that changes the answer", how: "Page and search text are both in the key. If searchText were missing, a new search would show the old results." },
      { principle: "Retry only what can recover", how: "A lost connection may work the next time. A 404 won't, so shouldRetryRequest stops at once." },
      { principle: "Ask only for what you need", how: "The list uses inc to get five fields per meal. The full recipe is loaded when you open it." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the Vite dev server", link: "https://nodejs.org" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
      { name: "A modern browser", version: "Chrome / Edge / Firefox", why: "The Network tab shows each API request" },
    ],
    dependencies: [
      { name: "@tanstack/react-query", kind: "dependency", why: "Fetching, caching and retries" },
      { name: "@tanstack/react-query-devtools", kind: "devDependency", why: "A panel in the browser that shows the cache" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Included in the Vite template" },
    ],
    commands: [
      { label: "Create the project", command: "npm create vite@latest recipe-finder -- --template react-ts\ncd recipe-finder\nnpm install" },
      { label: "Install TanStack Query", command: "npm install @tanstack/react-query" },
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
      description: "Delete src/App.css and src/assets, then create these folders. services/ talks to the API, queries/ talks to TanStack Query, and components/ shows the result.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `recipe-finder/
├── .env                        # The API address
├── package.json
└── src/
    ├── types/meal.ts           # What the API sends
    ├── services/mealApi.ts     # fetch + errors
    ├── queries/
    │   ├── queryClient.ts      # Cache settings
    │   └── mealQueries.ts      # Query keys
    ├── components/
    │   ├── Button/
    │   ├── ErrorMessage/
    │   ├── MealSearchForm/
    │   ├── MealGrid/
    │   ├── Pagination/
    │   ├── MealDetails/
    │   └── RecipeApp/          # Puts everything together
    ├── App.tsx
    ├── index.css
    └── main.tsx`,
        },
        { file: "package.json", language: "json", code: packageJsonSrc },
        { file: ".env", language: "ini", code: ENV },
      ],
      tip: "Vite only gives your code variables that start with VITE_. Anyone can read them in the browser, so never put a secret there.",
    },
    {
      title: "Look at the API first",
      description:
        "Before you write code, look at the answer. FreeAPI wraps every answer in { statusCode, data, message, success }. " +
        "For a list, data holds the page information, and data.data holds the meals.",
      files: [{ file: "GET /public/meals?page=1&limit=12&inc=… (one meal shown)", language: "json", code: SAMPLE_RESPONSE }],
    },
    {
      title: "Describe the data with types",
      description: "The names (strMeal, strArea) come from the API, so we keep them. MealSummary is for the cards, and MealRecipe is the full recipe.",
      files: [{ file: "src/types/meal.ts", language: "ts", code: mealTypeSrc }],
    },
    {
      title: "Call the API",
      description:
        "This is the only file that uses fetch. fetch does not throw an error for a 404 or 500, so we check response.ok ourselves. " +
        "If we didn't, TanStack Query would think the request worked.",
      files: [{ file: "src/services/mealApi.ts", language: "ts", code: mealApiSrc }],
      tip: "signal comes from TanStack Query. If you leave a page before its request is done, the request is cancelled.",
    },
    {
      title: "Set up the cache",
      description:
        "By default, cached data is stale at once. We set staleTime to one minute, because recipes don't change often. shouldRetryRequest decides which errors are worth another try.",
      files: [{ file: "src/queries/queryClient.ts", language: "ts", code: queryClientSrc }],
    },
    {
      title: "Define the queries",
      description:
        "A query is a key and a function. The key works like the name of a box in the cache: same key, same box. " +
        "keepPreviousData keeps the old page on screen while the next one loads, so the page doesn't jump.",
      files: [{ file: "src/queries/mealQueries.ts", language: "ts", code: mealQueriesSrc }],
      tip: "Try it: remove searchText from the key and search for something. The list doesn't change, because the key is the same.",
    },
    {
      title: "Give the cache to the app",
      description: "QueryClientProvider makes the cache available to every component. ReactQueryDevtools adds a small button in the corner that opens the cache.",
      files: [
        { file: "src/main.tsx", language: "tsx", code: mainSrc },
        { file: "src/App.tsx", language: "tsx", code: appSrc },
        { file: "src/index.css", language: "css", code: indexCssSrc },
      ],
    },
    {
      title: "Build the button and the error message",
      description: "Two small components that the others use. ErrorMessage always offers a way to try again.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "src/components/ErrorMessage/ErrorMessage.tsx", language: "tsx", code: errorMessageSrc },
        { file: "src/components/ErrorMessage/ErrorMessage.module.css", language: "css", code: errorMessageCssSrc },
      ],
    },
    {
      title: "Build the search, the cards and the pages",
      description: "These components only get props and call functions. None of them knows about TanStack Query, so they are easy to read and reuse.",
      files: [
        { file: "src/components/MealSearchForm/MealSearchForm.tsx", language: "tsx", code: searchFormSrc },
        { file: "src/components/MealSearchForm/MealSearchForm.module.css", language: "css", code: searchFormCssSrc },
        { file: "src/components/MealGrid/MealGrid.tsx", language: "tsx", code: mealGridSrc },
        { file: "src/components/MealGrid/MealGrid.module.css", language: "css", code: mealGridCssSrc },
        { file: "src/components/Pagination/Pagination.tsx", language: "tsx", code: paginationSrc },
        { file: "src/components/Pagination/Pagination.module.css", language: "css", code: paginationCssSrc },
      ],
    },
    {
      title: "Show one recipe",
      description:
        "MealDetails has its own useQuery with the meal id in the key. The API sends ingredients in 20 separate fields, so getIngredientLines() turns them into a simple list.",
      files: [
        { file: "src/components/MealDetails/MealDetails.tsx", language: "tsx", code: mealDetailsSrc },
        { file: "src/components/MealDetails/MealDetails.module.css", language: "css", code: mealDetailsCssSrc },
      ],
    },
    {
      title: "Put everything together",
      description:
        "RecipeApp remembers the page, the search and the open recipe. When one of them changes, the query key changes and TanStack Query does the rest. There is no useEffect.",
      files: [
        { file: "src/components/RecipeApp/RecipeApp.tsx", language: "tsx", code: recipeAppSrc },
        { file: "src/components/RecipeApp/RecipeApp.module.css", language: "css", code: recipeAppCssSrc },
      ],
      tip: "isPending means there is no data yet. isFetching means a request is running, and it is also true when old data is on screen.",
    },
    {
      title: "Run it and watch the requests",
      description:
        "Open http://localhost:5173 with DevTools (F12) → Network. Go to page 2 and back, search, and open a recipe twice. Count the requests. " +
        "Then open the TanStack Query devtools and find the key of each page.",
      command: "npm run dev",
      tip: "Do you see \"Cannot reach FreeAPI\"? Open the API link from Prerequisites in a new tab. If it doesn't load there either, the API is offline and your code is probably fine.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "When you finish, you have a Recipe Finder with photos, search, pages and full recipes. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the same app in your own folder.",
    screenshots: [],
    skill: {
      name: "tanstack-query-react",
      description: "Creates the React + TypeScript project, adds TanStack Query, builds the Recipe Finder on FreeAPI, and checks caching, pages and errors.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a \"Surprise me\" button that uses GET /public/meals/meal/random.",
      "Change staleTime to 0 and watch the Network tab. What is different?",
      "Load a recipe early when the mouse is over its card (hint: prefetchQuery with mealRecipeQueryOptions).",
      "Show books in a second tab with GET /public/books.",
      "Learn useMutation, which creates and changes data, with the FreeAPI todos.",
    ],
  },
};

export default reactTanstackQueryLesson;

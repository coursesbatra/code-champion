---
name: tanstack-query-react
description: Sets up and builds "Recipe Finder", a frontend-only React + TypeScript + Vite app that calls a real public API (FreeAPI by Hitesh Choudhary, the meals endpoints) with TanStack Query v5 (query keys, caching, staleTime, retries, pagination with keepPreviousData, prefetching, loading and error states), following the design of the website lesson /learn/react/tanstack-query. Use when the user wants to create, scaffold or rebuild the React API calling / TanStack Query project.
---

# Recipe Finder: API calling in React with TanStack Query

Build a React app that searches meals, shows them page by page, and opens the full recipe. All data comes from
FreeAPI. TanStack Query does the fetching, caching, retries and cancelling.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `recipe-finder` (stop if it already exists) |
| API base URL? | `https://api.freeapi.app/api/v1` |
| Build it all now, or teach step by step? | build |

No API key, database or server is needed.

## 2. Stack

- React 19 + TypeScript + Vite (`react-ts` template), Node.js 22+.
- `@tanstack/react-query` v5, and `@tanstack/react-query-devtools` as a dev dependency. No other packages (no axios, no router).
- CSS Modules only.

## 3. Specification

**API** (only GET requests). Every answer is `{ statusCode, data, message, success }`.

| URL | `data` |
|-----|--------|
| `/public/meals?page=1&limit=12&query=dal&inc=id,strMeal` | `{ page, limit, totalPages, totalItems, previousPage, nextPage, currentPageItems, data: Meal[] }` |
| `/public/meals/:id` | one full meal, or 404 with `message: "Meal does not exist."` |

- `query` searches in the meal name. Send it in lowercase, and leave it out when it is empty.
- `inc` picks the fields. The list asks for `id,strMeal,strCategory,strArea,strMealThumb` only.
- A full meal also has `strInstructions`, `strYoutube`, `strIngredient1`…`20` and `strMeasure1`…`20`. Unused ones are `""` or `null`.

**Features**
- A grid of 12 recipe cards: photo, name, category and area.
- Search on submit. A new search goes back to page 1. No results: "No meals found. Try another word."
- Previous / Next with "Page X of Y". The old page stays visible while the next one loads.
- Pointing at Next (or focusing it) prefetches the next page.
- Open a card: the full recipe with ingredients, instructions and a YouTube link, and a Back button that keeps the page and search.
- A status line ("Loading…" or "293 meals") and a Refresh button.
- On an error: the message and a "Try again" button. If the API can't be reached: "Cannot reach FreeAPI. Check your internet connection, or try again later."

## 4. Structure

```
recipe-finder/
├── .env                           # VITE_API_URL
└── src/
    ├── main.tsx                   # QueryClientProvider + devtools
    ├── App.tsx, index.css
    ├── types/meal.ts              # MealSummary, MealRecipe, MealPage
    ├── services/mealApi.ts        # ApiError, fetchMealPage, fetchMealRecipe: the only file that calls fetch
    ├── queries/queryClient.ts     # staleTime 1 minute, shouldRetryRequest
    ├── queries/mealQueries.ts     # mealPageQueryOptions, mealRecipeQueryOptions: key + fetch function
    └── components/                # Button, ErrorMessage, MealSearchForm, MealGrid, Pagination, MealDetails, RecipeApp
```

Every component has its own folder with `Name.tsx` + `Name.module.css`.

## 5. Rules

- Server data lives in TanStack Query. `useState` only holds the page, the search text and the open recipe. Never copy query data into `useState`.
- No `useEffect` for fetching.
- Everything that changes the answer goes in the query key: `["meals", "page", { page, searchText }]` and `["meals", "recipe", mealId]`.
- Use `queryOptions()`, so `useQuery` and `prefetchQuery` share the same key.
- `fetch` doesn't throw on 404 or 500: check `response.ok` and throw `ApiError(status, message)`.
- Pass `signal` from the query function to `fetch`.
- Retry at most 2 times, and never for a 4xx error.
- Use v5 names: `isPending`, `gcTime`, `placeholderData: keepPreviousData`.
- Function names say what they do. Avoid generic names such as `getData` or `handle`.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Run `npm create vite@latest recipe-finder -- --template react-ts`, then `npm install` in the folder.
3. Run `npm install @tanstack/react-query` and `npm install -D @tanstack/react-query-devtools`.
4. Delete `src/App.css` and `src/assets/`, and write `.env`.
5. Write the files: types → mealApi → queryClient → mealQueries → main → Button → ErrorMessage → MealSearchForm → MealGrid → Pagination → MealDetails → RecipeApp → App.
6. `npm run build` must pass, then run `npm run dev`.

## 7. Verify

First open `https://api.freeapi.app/api/v1/public/meals?page=1&limit=1` in the browser. If it doesn't answer, the API
is down: tell the user, and check test 7 now and the others later.

| # | Do this | Expect |
|---|---------|--------|
| 1 | Open the app | "Loading recipes…", then 12 cards |
| 2 | Next, then Previous within a minute | Page 1 shows at once, with no new request in the Network tab |
| 3 | Point at Next, wait, click | The next page shows at once |
| 4 | Search "chicken" | Only matching meals, on page 1 |
| 5 | Search "zzzz" | "No meals found. Try another word." |
| 6 | Open a recipe, go back, open it again | The second time there is no loading text |
| 7 | Put a wrong host in `VITE_API_URL` and restart | The error message with "Try again", after the retries |

## 8. Teaching mode

1. Start with `mealApi.ts` and explain the response wrapper and `response.ok`.
2. Show one `useQuery` with a fixed page, and look at it in the devtools.
3. Add the page to the key, then the search. Ask the learner what happens if `searchText` is missing from the key.
4. Add `keepPreviousData`, then prefetching, and compare them in the Network tab.
5. Finish with the details view and the error state.

The lesson at `/learn/react/tanstack-query` is the reference design.

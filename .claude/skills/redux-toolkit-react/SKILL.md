---
name: redux-toolkit-react
description: Sets up and builds "Cart Store", a frontend-only React + TypeScript + Vite shop that uses Redux Toolkit for client state (cart and product filters) together with TanStack Query v5 for server state (products from FreeAPI by Hitesh Choudhary), with typed hooks, slices, selectors, a cart saved in localStorage, search, pages and prefetching, following the design of the website lesson /learn/react/redux-toolkit. Use when the user wants to create, scaffold or rebuild the React project with Redux Toolkit and TanStack Query.
---

# Cart Store: Redux Toolkit + TanStack Query

Build a small shop. Products come from FreeAPI through TanStack Query. The cart, the page number and the search text
live in Redux Toolkit. The point of the project is this split: **server data in TanStack Query, user choices in Redux**.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `cart-store` (stop if it already exists) |
| API base URL? | `https://api.freeapi.app/api/v1` |
| Build it all now, or teach step by step? | build |

No API key, database or server is needed.

## 2. Stack

- React 19 + TypeScript + Vite (`react-ts` template), Node.js 22+.
- `@reduxjs/toolkit` v2, `react-redux` v9 and `@tanstack/react-query` v5. `@tanstack/react-query-devtools` as a dev dependency.
- No other packages (no axios, no router, no redux-persist). Don't use RTK Query: TanStack Query does that job here.
- CSS Modules only.

## 3. Specification

**API** (only GET requests). Every answer is `{ statusCode, data, message, success }`.

| URL | `data` |
|-----|--------|
| `/public/randomproducts?page=1&limit=12&query=phone` | `{ page, limit, totalPages, totalItems, …, data: Product[] }` |
| `/public/randomproducts/:id` | one `Product`, or 404 with `message: "Product does not exist."` |

- `Product` = `id, title, description, price, rating, stock, brand, category` (there are more fields; ignore them).
- Don't show the product photos: the image links of this API are broken.
- `query` searches in title, description and category. Leave it out when it is empty.

**Redux state**

```
cart:           { items: [{ productId, quantity }] }
productFilters: { page, searchText }
```

| Action | What it does |
|--------|--------------|
| `productAddedToCart({ productId, stock })` | adds one piece, never more than `stock` |
| `productQuantityDecreased(productId)` | takes one away; the last one removes the product |
| `productRemovedFromCart(productId)` | removes the product |
| `cartCleared()` | empties the cart |
| `searchTextChanged(text)` | sets the search and goes back to page 1 |
| `pageChanged(page)` | sets the page |

**Features**
- A grid of 12 products with category, title, brand, rating, price and an add button. The button shows the quantity in the cart, and "No more in stock" at the limit.
- Search on submit. No results: "No products found. Try another word."
- Previous / Next. The old page stays visible while the next one loads, and pointing at Next prefetches it.
- A header button with the number of pieces: "🛒 Cart (3)".
- The cart view: title, price, − and +, Remove, Total and "Empty cart". Empty: "Your cart is empty. Add a product first."
- The cart is saved in `localStorage` under `cart-store-items`. Broken saved data gives an empty cart.
- Loading states, and errors with a "Try again" button.

## 4. Structure

```
cart-store/
├── .env                              # VITE_API_URL
└── src/
    ├── main.tsx                      # Redux Provider + QueryClientProvider + devtools
    ├── App.tsx, index.css
    ├── types/product.ts
    ├── services/productApi.ts        # ApiError, fetchProductPage, fetchProductById: the only file that calls fetch
    ├── queries/queryClient.ts        # staleTime 1 minute, shouldRetryRequest (2 retries, none for 4xx)
    ├── queries/productQueries.ts     # productPageQueryOptions, productByIdQueryOptions
    ├── store/cartSlice.ts            # cart actions and selectors
    ├── store/productFiltersSlice.ts  # page and search
    ├── store/cartStorage.ts          # loadCartItemsFromStorage, saveCartItemsToStorage
    ├── store/store.ts                # configureStore, RootState, AppDispatch
    ├── store/hooks.ts                # useAppDispatch, useAppSelector
    └── components/                   # Button, ErrorMessage, Pagination, StoreApp, StoreHeader,
                                      # ProductSearchForm, ProductList, ProductCard, CartView, CartLine
```

Every component has its own folder with `Name.tsx` + `Name.module.css`.

## 5. Rules

- Never copy products into Redux. The cart keeps only ids and quantities; the cart view gets titles and prices with `useQueries`.
- Redux values that change the answer go into the query key: `["products", "page", { page, searchText }]`.
- Reducers are pure: no fetch and no `localStorage` inside them. `store.subscribe` saves the cart, only when `items` changed.
- Name actions after what happened (`productAddedToCart`), not `setCart` or `update`.
- Components use `useAppSelector` and `useAppDispatch`, and select the smallest value they need.
- State that only one component needs stays in `useState`: the text being typed, and whether the cart is open.
- Check `response.ok` and throw `ApiError`. Pass `signal` to `fetch`.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Run `npm create vite@latest cart-store -- --template react-ts`, then `npm install` in the folder.
3. Run `npm install @reduxjs/toolkit react-redux @tanstack/react-query` and `npm install -D @tanstack/react-query-devtools`.
4. Delete `src/App.css` and `src/assets/`, and write `.env`.
5. Write the files: types → productApi → queries → slices → cartStorage → store → hooks → main → components → App.
6. `npm run build` must pass, then run `npm run dev`.

## 7. Verify

First open `https://api.freeapi.app/api/v1/public/randomproducts?page=1&limit=1` in the browser. If it doesn't answer,
the API is down: tell the user, and do these checks later.

| # | Do this | Expect |
|---|---------|--------|
| 1 | Add two products, one of them twice | The header shows "Cart (3)" |
| 2 | Refresh the page | Still "Cart (3)" |
| 3 | Open the cart | Titles, prices and the right total |
| 4 | Press − until a product reaches 0 | It leaves the cart |
| 5 | Press + up to the stock | + is disabled |
| 6 | Go to page 3, then search "phone" | Results start at page 1 |
| 7 | Open the cart and go back | The same page and search are still there |
| 8 | Put `hello` in `cart-store-items` (DevTools → Application) and refresh | An empty cart, no crash |

## 8. Teaching mode

1. Ask the learner to sort the data into two lists: "belongs to the server" and "the user chose it".
2. Build the product list with TanStack Query and a fixed page.
3. Add `productFiltersSlice` and put its values in the query key. Watch both devtools.
4. Add `cartSlice`, the header count and the add button.
5. Build the cart view. Ask why the price is not saved in Redux, then add `cartStorage`.

The lesson at `/learn/react/redux-toolkit` is the reference design.

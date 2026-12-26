---
name: fashion-store-nodejs
description: Sets up and builds "Threadline", an intermediate fashion e-commerce store with three categories (Men, Women, Kids) and sub-categories (T-shirts, Shirts, Jeans, Dresses, Kurtas...), using an Express 5 + Mongoose + MongoDB API (catalog, filtered/sorted/paginated products, orders with server-side prices and per-size stock reservation) and a React + TypeScript + Vite + React Router frontend (shop with URL filters, product page with sizes, bag in localStorage, checkout, order confirmation), following the website lesson /learn/nodejs/fashion-store. Asks for the user's MongoDB connection URI instead of installing a database. Use when the user wants to create, scaffold or rebuild the clothing / fashion e-commerce project with React, Express and MongoDB.
---

# Threadline: fashion e-commerce (React + Express + MongoDB)

Build two apps in one folder: `backend/` (REST API on MongoDB) and `frontend/` (React shop).
Three categories only: **Men, Women, Kids**. Brand and product names are invented; never use a real
store's name, logo or branding.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `fashion-store` |
| MongoDB connection URI? | none yet: use the placeholder below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or check a database. Don't run Docker, installers or `mongod`,
and don't probe the machine for them.
- If the user gives a URI, write it to `backend/.env` as `MONGODB_URI`.
- If not, write `MONGODB_URI=mongodb://localhost:27017/fashion_store`, finish the build, and tell the user:
  "Put your MongoDB URI in `backend/.env` (`MONGODB_URI`), then run `npm run seed` and `npm run dev`."
- Only if the user **asks** how to get MongoDB, list options: a local install, MongoDB Atlas (free), or Docker if they use it.

## 2. Stack

- **Backend:** Node.js 22+, Express 5, ES modules. Only `express`, `cors`, `mongoose`. No dotenv/nodemon:
  scripts use `--env-file=.env` and `--watch`. Scripts: `dev`, `start`, `seed`.
- **Frontend:** Vite `react-ts` template + `react-router-dom`. Nothing else (no UI kit, no state library,
  no axios). CSS Modules; `index.css` holds only page background and font.

## 3. Specification

**Catalog** (`constants/catalog.js`, the single source of truth, served at `GET /api/catalog`):

| Category | Sizes | Sub-categories |
|----------|-------|----------------|
| men | XS S M L XL XXL | t-shirts, shirts, jeans, jackets |
| women | XS S M L XL XXL | tops, dresses, kurtas, jeans |
| kids | 2-3Y 4-5Y 6-7Y 8-9Y 10-11Y | t-shirts, shirts, dresses, shorts |

Sorts: `popular` (ratingCount desc, default), `newest`, `price-asc`, `price-desc`, `discount`; always add `_id` as the tie-breaker.
Delivery: free from ₹999, else ₹99. Max 10 of one product in one size per order.

**Product:** name, slug (unique, used in URLs), brand, description, category (enum), subCategory
(must belong to the category: custom validator), price ≤ mrp (in rupees), discountPercent (computed in a
`pre("validate")` hook and stored, so it can be sorted), colour { name, hex }, variantType "Size", variants [{ label (a size), stock ≥ 0 }],
rating 0–5, ratingCount, timestamps. Index `{ category, subCategory, price }`. JSON: `id`, no `_id`/`__v`.

**Order:** customer { name, phone `/^[6-9]\d{9}$/`, address, city, pincode `/^\d{6}$/` } with these messages:
"Name is required.", "Phone must be a 10-digit Indian mobile number.", "Address is required.", "City is required.",
"Pincode must be 6 digits."; items copied from products at checkout (product id, slug, name, brand, colourHex,
subCategory, variantType, variant, quantity, price, mrp); mrpTotal, discount, deliveryFee, total; paymentMethod `cod`;
status placed | shipped | delivered | cancelled.

**API** (base `/api`, every error `{ message }`):

| Method | URL | Success | Errors |
|--------|-----|---------|--------|
| GET | `/catalog` | 200 `{ categories, delivery: { freeFrom, fee }, maxQuantityPerItem }` | |
| GET | `/products?category&subCategory&size&minPrice&maxPrice&search&sort&page&limit` | 200 `{ items, page, limit, total, totalPages }` | 400 |
| GET | `/products/:slug` | 200 | 404 `Product "{slug}" not found.` |
| POST | `/orders` `{ customer, items: [{ productId, variant, quantity }] }` | 201 Order | 400, 404, 409 |
| GET | `/orders/:id` | 200 | 400, 404 `Order {id} not found.` |
| GET | `/health` | 200 `{ status: "ok" }` | |

- Query parsing (`utils/parseProductQuery.js`): unknown category / sub-category / size / sort → 400 with
  `Unknown category "x".` style messages; `size` matches only variants with that label and stock > 0 (`$elemMatch`); search
  ≤ 50 chars, regex-escaped, case-insensitive on name or brand; page ≥ 1; limit 1–48, default 12.
- Placing an order (`services/order.service.js`), in this order:
  1. "Delivery details are required." if `customer` is missing; bag checks: "Your bag is empty.", at most 20 lines,
     valid productId, size, integer quantity ≥ 1; merge duplicate product+size lines; > 10 → 400.
  2. Load the products; missing → 404 "A product in your bag is no longer available."; size not sold → 400.
  3. Build the order with **database prices** (never the request's) and `await order.validate()` before touching stock.
  4. Reserve each line with ONE atomic `updateOne({ _id, variants: { $elemMatch: { label: variant, stock: { $gte: qty } } } }, { $inc: { "variants.$.stock": -qty } })`.
     If one fails → 409 "Only N left of NAME in size S." or "NAME is sold out in size S.", and put back what was already reserved.
  5. `order.save()`; on any error after reserving, release the stock and rethrow.

**Frontend pages** (`react-router-dom`, one `Layout` with header + footer + `ScrollRestoration`):
- `/` home: hero, 3 category cards with sub-category chips, "Biggest discounts" (`sort=discount&limit=4`).
- `/shop/:category` and `/shop` (search): `FiltersPanel` (sub-category radios, size pills, price ranges),
  sort select, `ProductGrid`, `Pagination`. **All filters in the URL search params**; changing a filter resets the page.
  Unknown category → not-found page.
- `/product/:slug`: image, brand, name, rating, `PriceTag`, `VariantSelector` (sold-out sizes disabled),
  "Only N left" when stock ≤ 3, "Add to bag" ("Please select a size." without a size), "Go to bag" link.
- `/bag`: lines with `QuantityStepper` (max = min(stock, 10)), Remove, `OrderSummary` with
  "Add ₹X more for FREE delivery", "Place order". Empty bag → message + link.
- `/checkout`: address form (same validation messages as the server), cash on delivery, "Confirm order";
  POST sends only productId/size/quantity; on 201 navigate to `/orders/:id` with `state.justPlaced` and clear the bag;
  on error show the server message (e.g. the 409) and keep the bag.
- `/orders/:id`: success banner when just placed, items, address, summary.
- Product pictures: a `ProductImage` placeholder (colour gradient + an icon per sub-category), no image hosting.

## 4. Structure

```
backend/src/
  config/env.js, config/db.js, constants/catalog.js,
  models/product.model.js, models/order.model.js,
  data/products.js (36 products: 3 per sub-category, some sizes low or 0 stock), scripts/seed.js (deleteMany + Product.create),
  utils/HttpError.js, utils/parseProductQuery.js,
  services/product.service.js (findPage with Promise.all(find, countDocuments), findBySlug), services/order.service.js,
  controllers/catalog.controller.js, controllers/order.controller.js,
  middlewares/validateId.js, middlewares/errorHandler.js (JSON parse, ValidationError → first message, CastError, 500),
  routes/catalog.routes.js (/api), routes/order.routes.js (/api/orders), app.js, server.js
frontend/src/
  types/{catalog,cart,order}.ts, services/{apiClient,orderApi}.ts, hooks/useApi.ts,
  catalog/{CatalogContext.ts,CatalogProvider.tsx,useCatalog.ts}, cart/{CartContext.ts,CartProvider.tsx,useCart.ts,cartStorage.ts,cartTotals.ts},
  utils/{formatPrice,priceRanges}.ts,
  components/{Layout,Header,Button,TextField,Alert,StatusMessage,ProductImage,PriceTag,ProductCard,ProductGrid,FiltersPanel,Pagination,VariantSelector,QuantityStepper,OrderSummary},
  pages/{HomePage,ShopPage,ProductPage,BagPage,CheckoutPage,OrderPage,NotFoundPage},
  router.tsx, App.tsx (CatalogProvider > CartProvider > RouterProvider), main.tsx, index.css
```
Every component and page: its own folder with `Name.tsx` + `Name.module.css`.
`backend/.env`: `PORT=8000`, `MONGODB_URI`, `CORS_ORIGIN=http://localhost:5173`. `frontend/.env`: `VITE_API_URL=http://localhost:8000/api`.
`.gitignore` in both: `node_modules`, `.env`.

## 5. Rules

- **Generic names:** a size is a *variant* (`variants: [{ label, stock }]`,
  `variantType: "Size"`); the cart, orders and API use `variant`. The order service uses a variant's own
  `price`/`mrp` when it has one, else the product's. `GET /api/catalog` also returns `store: { name, headline, tagline }`
  and an `icon` for every category and sub-category; Header, Layout, HomePage and ProductImage read them and hard-code nothing.

- Layers: routes → (validateId) → controller → service → model. Services throw `HttpError`; only `errorHandler` builds error responses.
- The server never trusts prices, totals or stock from the browser. The frontend's `cartTotals` mirrors the
  server's `calculateTotals` only for display.
- `useApi(path)` for every GET: it ignores answers for an old path. Writes go through `orderApi`.
- `CatalogProvider` loads `/api/catalog` once; components never hard-code categories, sizes or delivery rules.
- Format money with `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })`.

## 6. Build steps

1. Check `node -v` (22+). Create `backend/`: `npm init -y`, `npm install express cors mongoose`, set `"type": "module"` and the scripts, write `.env` + `.gitignore`.
2. Write the backend: config → constants → models → data + seed → utils → services → controllers → middlewares → routes → app → server.
3. Frontend: `npm create vite@latest frontend -- --template react-ts`, `npm install`, `npm install react-router-dom`; delete `src/App.css` and `src/assets/`.
4. Write the frontend: types → services → hooks → catalog → cart → utils → components → pages → router → App → main.
5. `npm run build` in `frontend/` must pass. Then tell the user to run `npm run seed` and `npm run dev` in `backend/`, and `npm run dev` in `frontend/`.

## 7. Verify

```bash
curl http://localhost:8000/api/catalog                                                  # 200
curl "http://localhost:8000/api/products?category=women&subCategory=kurtas&sort=price-asc"   # 200, 3 items
curl "http://localhost:8000/api/products?category=men&subCategory=dresses"               # 400 Unknown sub-category
curl http://localhost:8000/api/products/does-not-exist                                    # 404
# POST /api/orders with a real productId → 201; quantity above the stock → 409; bad pincode → 400 "Pincode must be 6 digits."
```
UI: filter + sort + page and press Back; add two sizes of one product; refresh the bag; place an order and refresh the confirmation page.

## 8. Teaching mode

1. Start with the data: catalog constants, Product model and the seed. Explain embedded sizes with stock, and the price/MRP rule.
2. Listing: query string → filter → `find` + `countDocuments` → pagination. Test with curl.
3. Orders: why the server re-reads prices, the atomic reserve with `$elemMatch` + `$inc`, the 409, and the undo.
4. Frontend: router + layout → catalog context → shop page with URL filters → product page → cart context → checkout → order page.

The lesson at `/learn/nodejs/fashion-store` is the reference design.

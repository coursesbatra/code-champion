---
name: marketplace-nodejs
description: Sets up and builds "Kartova", an advanced Amazon-style marketplace with four departments (Electronics, Gadgets, Clothing, Home & Kitchen), using an Express 5 + Mongoose + MongoDB API (catalog, products with priced variants, specs and highlights, brand / rating / price / fast-delivery filters, sorting and pagination, reviews in their own collection with an atomic rating average, orders with server-side prices and per-variant stock reservation) and a React + TypeScript + Vite + React Router frontend (shop with URL filters, product page with variant price, specs and reviews, cart in localStorage, checkout, order confirmation), following the website lesson /learn/nodejs/marketplace. Asks for the user's MongoDB connection URI instead of installing a database. Use when the user wants to create, scaffold or rebuild the Amazon-like / multi-category e-commerce project with React, Express and MongoDB.
---

# Kartova: multi-department marketplace (React + Express + MongoDB)

Build two apps in one folder: `backend/` (REST API on MongoDB) and `frontend/` (React store).
The project is complete on its own. Brand and product names are invented; never use a real store's name,
logo or branding.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `marketplace` |
| MongoDB connection URI? | none yet: use the placeholder below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or check a database. Don't run Docker, installers or `mongod`,
and don't probe the machine for them.
- If the user gives a URI, write it to `backend/.env` as `MONGODB_URI`.
- If not, write `MONGODB_URI=mongodb://localhost:27017/marketplace`, finish the build, and tell the user:
  "Put your MongoDB URI in `backend/.env` (`MONGODB_URI`), then run `npm run seed` and `npm run dev`."
- Only if the user **asks** how to get MongoDB, list options: a local install, MongoDB Atlas (free), or Docker if they use it.

## 2. Stack

- **Backend:** Node.js 22+, Express 5, ES modules. Only `express`, `cors`, `mongoose`. No dotenv/nodemon:
  scripts use `--env-file=.env` and `--watch`. Scripts: `dev`, `start`, `seed`.
- **Frontend:** Vite `react-ts` template + `react-router-dom`. Nothing else (no UI kit, no state library,
  no axios). CSS Modules; `index.css` holds only page background and font.

## 3. Specification

**Catalog** (`constants/catalog.js`, the single source of truth, served at `GET /api/catalog`):
- `STORE = { name: "Kartova", headline: "Everything you need, in one place", tagline: "Electronics, gadgets, clothing and home essentials from top brands." }`
- `CATEGORIES`, each `{ id, name, icon, subCategories: [{ id, name, icon }] }`:

| Department | Sub-categories |
|------------|----------------|
| electronics | mobiles, laptops, televisions, audio |
| gadgets | smartwatches, cameras, gaming, accessories |
| clothing | mens-clothing, womens-clothing, kids-clothing |
| home-kitchen | kitchen-appliances, cookware, furniture |

- Sorts: `popular` (ratingCount desc, default), `rating` (rating desc, ratingCount desc), `newest`, `price-asc`,
  `price-desc`, `discount`; always add `_id` as the tie-breaker.
- Delivery: free from ₹499, else ₹40. Max 5 of one product variant per order.

**Product:** name, slug (unique, used in URLs), brand, description, `highlights: string[]`,
`specs: [{ name, value }]`, category (enum), subCategory (must belong to the category: custom validator),
colour { name, hex }, `variantType` (default "Model"; "Storage", "Screen size", "Size", "Colour"…),
`variants: [{ label, price, mrp, stock ≥ 0 }]` (at least one), `fastDelivery`, rating 0–5, ratingCount, timestamps.
`pre("validate")`: each variant's price ≤ mrp (else "Price cannot be higher than the MRP."), then copy the
**cheapest** variant's price, mrp and discountPercent to the product (the "from" price, stored so it can be filtered and sorted).
Indexes `{ category, subCategory, price }` and `{ brand }`. JSON: `id`, no `_id`/`__v`.

**Review** (own collection, never embedded): `product` (ref), `name` 2–40, `rating` integer 1–5, `title` ≤ 80,
`comment` ≤ 1000, timestamps. Messages: "Name is required.", "Name must be at least 2 characters.",
"Rating is required.", "Rating must be between 1 and 5.", "Rating must be a whole number.", "Title is required.",
"Review text is required.". Index `{ product: 1, createdAt: -1 }`.

**Order:** customer { name, phone `/^[6-9]\d{9}$/`, address, city, pincode `/^\d{6}$/` } with these messages:
"Name is required.", "Phone must be a 10-digit Indian mobile number.", "Address is required.", "City is required.",
"Pincode must be 6 digits."; items copied from products at checkout (product id, slug, name, brand, colourHex,
subCategory, variantType, variant, quantity, price, mrp); mrpTotal, discount, deliveryFee, total; paymentMethod `cod`;
status placed | shipped | delivered | cancelled.

**API** (base `/api`, every error `{ message }`):

| Method | URL | Success | Errors |
|--------|-----|---------|--------|
| GET | `/catalog` | 200 `{ store, categories, delivery: { freeFrom, fee }, maxQuantityPerItem }` | |
| GET | `/brands?category=` | 200 sorted `distinct("brand")` | |
| GET | `/products?category&subCategory&brand&minRating&fastDelivery&minPrice&maxPrice&search&sort&page&limit` | 200 `{ items, page, limit, total, totalPages }` | 400 |
| GET | `/products/:slug` | 200 | 404 `Product "{slug}" not found.` |
| GET | `/products/:slug/reviews?page=` | 200 `{ items, page, totalPages, rating, ratingCount }` (5 per page, newest first) | 400, 404 |
| POST | `/products/:slug/reviews` `{ name, rating, title, comment }` | 201 Review | 400, 404 |
| POST | `/orders` `{ customer, items: [{ productId, variant, quantity }] }` | 201 Order | 400, 404, 409 |
| GET | `/orders/:id` | 200 | 400, 404 `Order {id} not found.` |
| GET | `/health` | 200 `{ status: "ok" }` | |

- Query parsing (`utils/parseProductQuery.js`): unknown category / sub-category / sort → 400 (`Unknown category "x".` style);
  `brand=A,B` → `$in` (at most 10 names of ≤ 40 chars, else 400); `minRating` 1–4 → `rating $gte` (else
  400 "minRating must be between 1 and 4."); `fastDelivery=true` → match; price range → `$gte`/`$lte`; search ≤ 50 chars,
  regex-escaped, case-insensitive on name or brand; page ≥ 1; limit 1–48, default 12.
- Adding a review (`services/review.service.js`): find the product (404), read only the four client fields,
  `Review.create` (schema → 400), then ONE `Product.updateOne` with a pipeline:
  `rating = (rating × ratingCount + new) / (ratingCount + 1)`, `ratingCount + 1`, option `{ updatePipeline: true }` (Mongoose 9).
- Placing an order (`services/order.service.js`), in this order:
  1. "Delivery details are required." if `customer` is missing; cart checks: "Your cart is empty.", at most 20 lines,
     valid productId, variant, integer quantity ≥ 1; merge duplicate product+variant lines; > 5 → 400.
  2. Load the products; missing → 404 "A product in your cart is no longer available."; unknown variant → 400.
  3. Build the order with **each variant's database price** (never the request's) and `await order.validate()` before touching stock.
  4. Reserve each line with ONE atomic `updateOne({ _id, variants: { $elemMatch: { label: variant, stock: { $gte: qty } } } }, { $inc: { "variants.$.stock": -qty } })`.
     If one fails → 409 "Only N left of NAME in storage 8 GB / 256 GB." or "NAME is sold out in size M.", and put back what was already reserved.
  5. `order.save()`; on any error after reserving, release the stock and rethrow.

**Seed data:** 28 products (2 per sub-category), made-up brands, some variants with stock 1–2 or 0, and 8 reviews
attached by slug. `deleteMany` both collections, `Product.create` (hooks run), then `Review.create` with the new ids.
Prints `✅ Seeded 28 products and 8 reviews`.

**Frontend pages** (`react-router-dom`, one `Layout` with header + footer + `ScrollRestoration`):
- `/` home: hero (store headline and tagline), 4 department cards with sub-category chips, "Biggest discounts" (`sort=discount&limit=4`).
- `/shop/:category` and `/shop` (search): `FiltersPanel` (sub-category radios, brand checkboxes from `/brands`,
  rating radios "4★ & up" / 3 / 2, price ranges up to "₹50,000 and above", fast-delivery checkbox), sort select,
  `ProductGrid`, `Pagination`. **All filters in the URL search params**; changing a filter resets the page;
  `key={category}` on the panel. Unknown category → not-found page.
- `/product/:slug`: image, name, brand link, rating, `PriceTag` (selected variant's price, else the "from" price),
  `VariantSelector` (sold-out options disabled; hidden and preselected when there is one variant), "Only N left in stock." at ≤ 3,
  "Add to cart" ("Please select a storage." style message without a choice), "Go to cart" link, highlights,
  `SpecsTable`, then `Reviews` (summary, list, `Pagination`, `ReviewForm` with 5 star buttons). After posting:
  page 1 and reload (a version number in the URL).
- `/cart`: lines with `QuantityStepper` (max = min(stock, 5)), Remove, `OrderSummary` with
  "Add ₹X more for FREE delivery", "Place order". Empty cart → message + link.
- `/checkout`: address form (same messages as the server), cash on delivery, "Confirm order"; POST sends only
  productId/variant/quantity; on 201 navigate to `/orders/:id` with `state.justPlaced` and clear the cart; on error
  show the server message and keep the cart.
- `/orders/:id`: success banner when just placed, items, address, summary.
- Product pictures: a `ProductImage` placeholder (colour gradient + the sub-category's icon), no image hosting.
- Cart saved in localStorage under `kartova-cart`.

## 4. Structure

```
backend/src/
  config/env.js, config/db.js, constants/catalog.js,
  models/product.model.js, models/review.model.js, models/order.model.js,
  data/products.js (products + reviews), scripts/seed.js,
  utils/HttpError.js, utils/parseProductQuery.js,
  services/product.service.js (findPage with Promise.all(find, countDocuments), findBySlug),
  services/brand.service.js, services/review.service.js, services/order.service.js,
  controllers/catalog.controller.js, controllers/review.controller.js, controllers/order.controller.js,
  middlewares/validateId.js, middlewares/errorHandler.js (JSON parse, ValidationError → first message, CastError, 500),
  routes/catalog.routes.js (/api: catalog, brands, products, reviews), routes/order.routes.js (/api/orders), app.js, server.js
frontend/src/
  types/{catalog,review,cart,order}.ts, services/{apiClient,orderApi,reviewApi}.ts, hooks/useApi.ts,
  catalog/{CatalogContext.ts,CatalogProvider.tsx,useCatalog.ts}, cart/{CartContext.ts,CartProvider.tsx,useCart.ts,cartStorage.ts,cartTotals.ts},
  utils/{formatPrice,priceRanges}.ts,
  components/{Layout,Header,Button,TextField,Alert,StatusMessage,ProductImage,PriceTag,ProductCard,ProductGrid,
              FiltersPanel,Pagination,VariantSelector,QuantityStepper,OrderSummary,SpecsTable,Reviews,ReviewForm},
  pages/{HomePage,ShopPage,ProductPage,CartPage,CheckoutPage,OrderPage,NotFoundPage},
  router.tsx, App.tsx (CatalogProvider > CartProvider > RouterProvider), main.tsx, index.css
```
Every component and page: its own folder with `Name.tsx` + `Name.module.css`.
`backend/.env`: `PORT=8000`, `MONGODB_URI`, `CORS_ORIGIN=http://localhost:5173`. `frontend/.env`: `VITE_API_URL=http://localhost:8000/api`.
`.gitignore` in both: `node_modules`, `.env`.

## 5. Rules

- **One component per job, used everywhere.** Every button is `Button`, every input `TextField`, every error `Alert`,
  every pager `Pagination`, every price `PriceTag`. Never write a second component that does the same job.
- Layers: routes → (validateId) → controller → service → model. Services throw `HttpError`; only `errorHandler` builds error responses.
- The server never trusts prices, totals or stock from the browser. The frontend's `cartTotals` mirrors the
  server's `calculateTotals` only for display.
- Stock and the rating average are changed only with single atomic updates, never read → compute in JS → save.
- `useApi(path)` for every GET: it ignores answers for an old path. Writes go through `orderApi` and `reviewApi`.
- `CatalogProvider` loads `/api/catalog` once; components never hard-code departments, icons or delivery rules.
- Format money with `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })`.

## 6. Build steps

1. Create `backend/`: `npm init -y`, `npm install express cors mongoose`, set `"type": "module"` and the scripts, write `.env` + `.gitignore`.
2. Write the backend: config → constants → models → data + seed → utils → services → controllers → middlewares → routes → app → server.
3. Frontend: `npm create vite@latest frontend -- --template react-ts`, `npm install`, `npm install react-router-dom`; delete `src/App.css` and `src/assets/`.
4. Write the frontend: types → services → hooks → catalog → cart → utils → components → pages → router → App → main.
5. Tell the user to run `npm run seed` and `npm run dev` in `backend/`, and `npm run dev` in `frontend/`.
   Don't run the seed or the servers yourself unless the user asks and has given a URI.

## 7. Verify

```bash
curl http://localhost:8000/api/catalog                                         # 200, 4 departments
curl "http://localhost:8000/api/brands?category=electronics"                     # ["Lumora","Novix","Sonique","Voltix","Zentra"]
curl "http://localhost:8000/api/products?brand=Zentra,Lumora&minRating=4"        # 200
curl "http://localhost:8000/api/products?minRating=5"                            # 400
curl http://localhost:8000/api/products/zentra-x5-5g                             # 200, price 17999 (cheapest variant)
curl http://localhost:8000/api/products/does-not-exist                           # 404
# POST a review → 201; rating 9 → 400 "Rating must be between 1 and 5."
# POST /api/orders "8 GB / 256 GB" → 201 with 19999; "12 GB / 256 GB" → 409; bad pincode → 400
```
UI: tick two brands and press Back; pick a variant and watch the price; open the single-option charger; post a
review; refresh the cart; place an order and refresh the confirmation page.

## 8. Teaching mode

1. Data first: catalog constants, Product model (priced variants, the "from" price), Review model (reference vs embed), the seed.
2. Listing: query string → filter (`$in`, `$gte`) → `find` + `countDocuments` → pagination. Test with curl.
3. Reviews: paging, and the atomic average with a pipeline update.
4. Orders: why the server re-reads prices, the atomic reserve with `$elemMatch` + `$inc`, the 409, and the undo.
5. Frontend: basic components first (Button, TextField, Alert…) → router + layout → catalog context → shop page with URL
   filters → product page with specs and reviews → cart context → checkout → order page.

The lesson at `/learn/nodejs/marketplace` is the reference design.

# Threadline: a fashion e-commerce store (React + Express + MongoDB)

A clothing store with three categories, **Men, Women and Kids**, each with its own sub-categories
(T-shirts, Shirts, Jeans, Dresses, Kurtas…). Customers browse with filters, pick a size, fill a bag
and place a cash-on-delivery order. Brand and product names are made up for learning.

Level: **Intermediate**. It builds on the CRUD + MongoDB lesson: same layers, more real-world rules.

## Features

- Home page: categories with quick links, and the biggest discounts
- Shop page: filter by sub-category, size (only in-stock) and price; search; 5 sorts; pagination.
  Every filter lives in the URL, so Back, refresh and sharing a link all work.
- Product page: price, MRP and discount, size selector (sold-out sizes disabled), "Only 2 left" warning
- Bag: saved in `localStorage`; change quantity, remove, price breakdown, free delivery from ₹999
- Checkout: address form with validation, cash on delivery
- Orders: the server looks up real prices, **reserves stock size by size** (409 if sold out, with undo),
  and saves a copy of each item so old orders never change

## Tech

| Part     | Used here                                                                  |
|----------|----------------------------------------------------------------------------|
| Backend  | Node.js 22+, Express 5, Mongoose 9 (only `express`, `cors`, `mongoose`)    |
| Database | MongoDB: `products` and `orders` collections                               |
| Frontend | React + TypeScript + Vite, `react-router-dom`, CSS Modules                 |

## API

Base URL `http://localhost:8000/api`. Every error is JSON `{ "message": "..." }`.

| Method | URL | What it does | Success | Errors |
|--------|-----|--------------|---------|--------|
| GET | `/catalog` | store name, categories, sub-categories (with icons), sizes, delivery rules | 200 | |
| GET | `/products?category=&subCategory=&size=&minPrice=&maxPrice=&search=&sort=&page=&limit=` | one page of products | 200 `{ items, page, limit, total, totalPages }` | 400 |
| GET | `/products/:slug` | one product | 200 | 404 |
| POST | `/orders` | place an order | 201 `Order` | 400, 404, 409 |
| GET | `/orders/:id` | one order | 200 | 400, 404 |
| GET | `/health` | is the API up? | 200 | |

`sort` = `popular` (default), `newest`, `price-asc`, `price-desc`, `discount`.

## Folder structure

```
fashion-store/
├── backend/
│   ├── .env                     # PORT, MONGODB_URI, CORS_ORIGIN
│   ├── package.json             # scripts: dev, start, seed
│   └── src/
│       ├── config/              # env.js (reads .env), db.js (connects Mongoose)
│       ├── constants/catalog.js # categories, sizes, sorts, delivery rules: one source of truth
│       ├── models/              # product.model.js, order.model.js
│       ├── data/products.js     # 36 sample products
│       ├── scripts/seed.js      # npm run seed
│       ├── utils/               # HttpError.js, parseProductQuery.js (URL query → Mongo filter)
│       ├── services/            # product.service.js, order.service.js (stock + totals)
│       ├── controllers/         # catalog.controller.js, order.controller.js
│       ├── middlewares/         # validateId.js, errorHandler.js
│       ├── routes/              # catalog.routes.js, order.routes.js
│       ├── app.js
│       └── server.js
└── frontend/
    ├── .env                     # VITE_API_URL
    └── src/
        ├── types/               # catalog.ts, cart.ts, order.ts
        ├── services/            # apiClient.ts, orderApi.ts
        ├── hooks/useApi.ts      # GET + loading/error, safe against slow old answers
        ├── catalog/             # CatalogProvider: loads /api/catalog once
        ├── cart/                # CartProvider, useCart, cartStorage, cartTotals
        ├── utils/               # formatPrice.ts, priceRanges.ts
        ├── components/          # Layout, Header, ProductCard, FiltersPanel, VariantSelector, ...
        ├── pages/               # Home, Shop, Product, Bag, Checkout, Order, NotFound
        ├── router.tsx, App.tsx, main.tsx, index.css
```

## Run it

Requirements: **Node.js 22+** and a **MongoDB** connection string (local, Docker or MongoDB Atlas).

```bash
# Backend
cd backend
npm install
# create .env:
#   PORT=8000
#   MONGODB_URI=mongodb://localhost:27017/fashion_store
#   CORS_ORIGIN=http://localhost:5173
npm run seed      # adds the 36 sample products
npm run dev       # http://localhost:8000/api/products

# Frontend (second terminal)
cd frontend
npm install       # needs react-router-dom
# create .env:  VITE_API_URL=http://localhost:8000/api
npm run dev       # http://localhost:5173
```

## Try these

```bash
curl "http://localhost:8000/api/products?category=men&subCategory=shirts&sort=price-asc"     # 200
curl "http://localhost:8000/api/products?category=kids&size=4-5Y"                             # 200, only kids items with 4-5Y in stock
curl "http://localhost:8000/api/products?sort=cheapest"                                       # 400 Unknown sort "cheapest".
curl "http://localhost:8000/api/products/classic-crew-neck-tee-navy"                          # 200
curl "http://localhost:8000/api/products/nope"                                                # 404
curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" -d '{"customer":{"name":"Asha","phone":"9876543210","address":"12 MG Road","city":"Pune","pincode":"411001"},"items":[{"productId":"<id from /products>","variant":"M","quantity":1}]}'   # 201
```

On Windows PowerShell, use `curl.exe`.

## Learn more

- Lesson on the learning website: `/learn/nodejs/fashion-store`
- Claude Code skill that rebuilds this project: `.claude/skills/fashion-store-nodejs/SKILL.md`

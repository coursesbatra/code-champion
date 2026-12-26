# Kartova: a multi-department marketplace (React + Express + MongoDB)

An Amazon-style store with four departments (Electronics, Gadgets, Clothing, Home & Kitchen):
filters by brand, rating, price and fast delivery, products with variants that have their own prices
("8 GB / 128 GB", "55 inch"), specifications, customer reviews, a cart, checkout and orders with safe stock.

This project is complete on its own: everything it needs is in this folder.

```
marketplace/
├── backend/    Express 5 + Mongoose API (port 8000)
└── frontend/   React + TypeScript + Vite + React Router (port 5173)
```

## Run it

```bash
# Backend
cd backend
npm install
# create .env:
#   PORT=8000
#   MONGODB_URI=mongodb://localhost:27017/marketplace
#   CORS_ORIGIN=http://localhost:5173
npm run seed      # ✅ Seeded 28 products and 8 reviews
npm run dev

# Frontend (second terminal). frontend/src is the src folder of a Vite react-ts app:
npm create vite@latest frontend -- --template react-ts   # once, if you start from scratch
cd frontend
npm install
npm install react-router-dom
# create .env: VITE_API_URL=http://localhost:8000/api
npm run dev       # http://localhost:5173
```

## API

| Method | URL | Result |
|---|---|---|
| GET | /api/health | `{ status: "ok" }` |
| GET | /api/catalog | store, departments, delivery rules, max quantity |
| GET | /api/brands?category=electronics | `["Lumora", "Novix", "Sonique", "Voltix", "Zentra"]` |
| GET | /api/products?category=&subCategory=&brand=A,B&minRating=4&fastDelivery=true&minPrice=&maxPrice=&search=&sort=&page=&limit= | `{ items, page, limit, total, totalPages }`; 400 for unknown values |
| GET | /api/products/:slug | one product; 404 if missing |
| GET | /api/products/:slug/reviews?page=1 | `{ items, page, totalPages, rating, ratingCount }` |
| POST | /api/products/:slug/reviews | 201 review; 400 first validation message; 404 unknown product |
| POST | /api/orders | 201 order; 400 bad input; 404 product gone; 409 not enough stock |
| GET | /api/orders/:id | one order; 400 bad id; 404 missing |

Sorts: `popular`, `rating`, `newest`, `price-asc`, `price-desc`, `discount`.
Delivery is ₹40 below ₹499 and free from ₹499. At most 5 of one item per order.

## Key ideas

- **Variants with prices.** Each variant is `{ label, price, mrp, stock }`. The cheapest one is copied to
  `product.price` (the "from" price), so lists can filter and sort by price.
- **Never trust the browser.** An order sends only `{ productId, variant, quantity }`; the server reads the prices.
- **Atomic stock.** One `updateOne` checks the variant's stock and takes it; if a later line fails, earlier lines are put back.
- **Reviews in their own collection.** The product keeps only `rating` and `ratingCount`, updated in one pipeline update.

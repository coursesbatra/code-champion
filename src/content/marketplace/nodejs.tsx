import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/marketplace/nodejs.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/marketplace-nodejs/SKILL.md?raw";

// Backend: demos/marketplace/nodejs/backend
import packageJsonSrc from "../../demos/marketplace/nodejs/backend/package.json?raw";
import envSrc from "../../demos/marketplace/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/marketplace/nodejs/backend/src/config/db.js?raw";
import catalogConstSrc from "../../demos/marketplace/nodejs/backend/src/constants/catalog.js?raw";
import productModelSrc from "../../demos/marketplace/nodejs/backend/src/models/product.model.js?raw";
import reviewModelSrc from "../../demos/marketplace/nodejs/backend/src/models/review.model.js?raw";
import orderModelSrc from "../../demos/marketplace/nodejs/backend/src/models/order.model.js?raw";
import productsDataSrc from "../../demos/marketplace/nodejs/backend/src/data/products.js?raw";
import seedSrc from "../../demos/marketplace/nodejs/backend/src/scripts/seed.js?raw";
import httpErrorSrc from "../../demos/marketplace/nodejs/backend/src/utils/HttpError.js?raw";
import parseQuerySrc from "../../demos/marketplace/nodejs/backend/src/utils/parseProductQuery.js?raw";
import productServiceSrc from "../../demos/marketplace/nodejs/backend/src/services/product.service.js?raw";
import brandServiceSrc from "../../demos/marketplace/nodejs/backend/src/services/brand.service.js?raw";
import reviewServiceSrc from "../../demos/marketplace/nodejs/backend/src/services/review.service.js?raw";
import orderServiceSrc from "../../demos/marketplace/nodejs/backend/src/services/order.service.js?raw";
import catalogControllerSrc from "../../demos/marketplace/nodejs/backend/src/controllers/catalog.controller.js?raw";
import reviewControllerSrc from "../../demos/marketplace/nodejs/backend/src/controllers/review.controller.js?raw";
import orderControllerSrc from "../../demos/marketplace/nodejs/backend/src/controllers/order.controller.js?raw";
import validateIdSrc from "../../demos/marketplace/nodejs/backend/src/middlewares/validateId.js?raw";
import errorHandlerSrc from "../../demos/marketplace/nodejs/backend/src/middlewares/errorHandler.js?raw";
import catalogRoutesSrc from "../../demos/marketplace/nodejs/backend/src/routes/catalog.routes.js?raw";
import orderRoutesSrc from "../../demos/marketplace/nodejs/backend/src/routes/order.routes.js?raw";
import appSrc from "../../demos/marketplace/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/marketplace/nodejs/backend/src/server.js?raw";

// Frontend: demos/marketplace/nodejs/frontend
import catalogTypesSrc from "../../demos/marketplace/nodejs/frontend/src/types/catalog.ts?raw";
import reviewTypesSrc from "../../demos/marketplace/nodejs/frontend/src/types/review.ts?raw";
import cartTypesSrc from "../../demos/marketplace/nodejs/frontend/src/types/cart.ts?raw";
import orderTypesSrc from "../../demos/marketplace/nodejs/frontend/src/types/order.ts?raw";
import apiClientSrc from "../../demos/marketplace/nodejs/frontend/src/services/apiClient.ts?raw";
import orderApiSrc from "../../demos/marketplace/nodejs/frontend/src/services/orderApi.ts?raw";
import reviewApiSrc from "../../demos/marketplace/nodejs/frontend/src/services/reviewApi.ts?raw";
import useApiSrc from "../../demos/marketplace/nodejs/frontend/src/hooks/useApi.ts?raw";
import catalogContextSrc from "../../demos/marketplace/nodejs/frontend/src/catalog/CatalogContext.ts?raw";
import catalogProviderSrc from "../../demos/marketplace/nodejs/frontend/src/catalog/CatalogProvider.tsx?raw";
import useCatalogSrc from "../../demos/marketplace/nodejs/frontend/src/catalog/useCatalog.ts?raw";
import cartContextSrc from "../../demos/marketplace/nodejs/frontend/src/cart/CartContext.ts?raw";
import cartProviderSrc from "../../demos/marketplace/nodejs/frontend/src/cart/CartProvider.tsx?raw";
import useCartSrc from "../../demos/marketplace/nodejs/frontend/src/cart/useCart.ts?raw";
import cartStorageSrc from "../../demos/marketplace/nodejs/frontend/src/cart/cartStorage.ts?raw";
import cartTotalsSrc from "../../demos/marketplace/nodejs/frontend/src/cart/cartTotals.ts?raw";
import formatPriceSrc from "../../demos/marketplace/nodejs/frontend/src/utils/formatPrice.ts?raw";
import priceRangesSrc from "../../demos/marketplace/nodejs/frontend/src/utils/priceRanges.ts?raw";
import buttonSrc from "../../demos/marketplace/nodejs/frontend/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/Button/Button.module.css?raw";
import textFieldSrc from "../../demos/marketplace/nodejs/frontend/src/components/TextField/TextField.tsx?raw";
import alertSrc from "../../demos/marketplace/nodejs/frontend/src/components/Alert/Alert.tsx?raw";
import statusMessageSrc from "../../demos/marketplace/nodejs/frontend/src/components/StatusMessage/StatusMessage.tsx?raw";
import productImageSrc from "../../demos/marketplace/nodejs/frontend/src/components/ProductImage/ProductImage.tsx?raw";
import productImageCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/ProductImage/ProductImage.module.css?raw";
import priceTagSrc from "../../demos/marketplace/nodejs/frontend/src/components/PriceTag/PriceTag.tsx?raw";
import productCardSrc from "../../demos/marketplace/nodejs/frontend/src/components/ProductCard/ProductCard.tsx?raw";
import productCardCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/ProductCard/ProductCard.module.css?raw";
import productGridSrc from "../../demos/marketplace/nodejs/frontend/src/components/ProductGrid/ProductGrid.tsx?raw";
import filtersPanelSrc from "../../demos/marketplace/nodejs/frontend/src/components/FiltersPanel/FiltersPanel.tsx?raw";
import filtersPanelCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/FiltersPanel/FiltersPanel.module.css?raw";
import paginationSrc from "../../demos/marketplace/nodejs/frontend/src/components/Pagination/Pagination.tsx?raw";
import variantSelectorSrc from "../../demos/marketplace/nodejs/frontend/src/components/VariantSelector/VariantSelector.tsx?raw";
import variantSelectorCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/VariantSelector/VariantSelector.module.css?raw";
import quantityStepperSrc from "../../demos/marketplace/nodejs/frontend/src/components/QuantityStepper/QuantityStepper.tsx?raw";
import orderSummarySrc from "../../demos/marketplace/nodejs/frontend/src/components/OrderSummary/OrderSummary.tsx?raw";
import specsTableSrc from "../../demos/marketplace/nodejs/frontend/src/components/SpecsTable/SpecsTable.tsx?raw";
import specsTableCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/SpecsTable/SpecsTable.module.css?raw";
import reviewsSrc from "../../demos/marketplace/nodejs/frontend/src/components/Reviews/Reviews.tsx?raw";
import reviewsCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/Reviews/Reviews.module.css?raw";
import reviewFormSrc from "../../demos/marketplace/nodejs/frontend/src/components/ReviewForm/ReviewForm.tsx?raw";
import reviewFormCssSrc from "../../demos/marketplace/nodejs/frontend/src/components/ReviewForm/ReviewForm.module.css?raw";
import headerSrc from "../../demos/marketplace/nodejs/frontend/src/components/Header/Header.tsx?raw";
import layoutSrc from "../../demos/marketplace/nodejs/frontend/src/components/Layout/Layout.tsx?raw";
import homePageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/HomePage/HomePage.tsx?raw";
import shopPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/ShopPage/ShopPage.tsx?raw";
import shopPageCssSrc from "../../demos/marketplace/nodejs/frontend/src/pages/ShopPage/ShopPage.module.css?raw";
import productPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/ProductPage/ProductPage.tsx?raw";
import cartPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/CartPage/CartPage.tsx?raw";
import checkoutPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/CheckoutPage/CheckoutPage.tsx?raw";
import orderPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/OrderPage/OrderPage.tsx?raw";
import notFoundPageSrc from "../../demos/marketplace/nodejs/frontend/src/pages/NotFoundPage/NotFoundPage.tsx?raw";
import routerSrc from "../../demos/marketplace/nodejs/frontend/src/router.tsx?raw";
import appTsxSrc from "../../demos/marketplace/nodejs/frontend/src/App.tsx?raw";
import indexCssSrc from "../../demos/marketplace/nodejs/frontend/src/index.css?raw";

const BACKEND_ENV = `PORT=8000
MONGODB_URI=mongodb://localhost:27017/marketplace
CORS_ORIGIN=http://localhost:5173`;

const FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

const CURL_TESTS = `# The catalog (departments, delivery rules)
curl http://localhost:8000/api/catalog

# Brands in a department (for the brand filter)
curl "http://localhost:8000/api/brands?category=electronics"

# Two brands, 4★ and up, highest rated first (200)
curl "http://localhost:8000/api/products?category=electronics&brand=Zentra,Lumora&minRating=4&sort=rating"

# Fast delivery only, under ₹5,000 (200)
curl "http://localhost:8000/api/products?fastDelivery=true&maxPrice=4999"

# Wrong values (400)
curl "http://localhost:8000/api/products?minRating=5"
curl "http://localhost:8000/api/products?category=gadgets&subCategory=laptops"
curl "http://localhost:8000/api/products?sort=cheapest"

# A phone: price is the cheapest variant; each variant has its own price (200), and a missing one (404)
curl http://localhost:8000/api/products/zentra-x5-5g
curl http://localhost:8000/api/products/does-not-exist

# Reviews, page 1 (200)
curl http://localhost:8000/api/products/zentra-x5-5g/reviews

# Write a review (201), then a bad one (400 "Rating must be between 1 and 5.")
curl -X POST http://localhost:8000/api/products/zentra-x5-5g/reviews -H "Content-Type: application/json" \\
  -d '{"name":"Asha","rating":5,"title":"Loved it","comment":"Fast and the battery lasts all day."}'
curl -X POST http://localhost:8000/api/products/zentra-x5-5g/reviews -H "Content-Type: application/json" \\
  -d '{"name":"Asha","rating":9,"title":"Hmm","comment":"Too many stars."}'

# Order the 256 GB phone (201): the total uses that variant's price, ₹19,999. Copy the product "id" from above.
curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" \\
  -d '{"customer":{"name":"Asha","phone":"9876543210","address":"12 MG Road","city":"Pune","pincode":"411001"},"items":[{"productId":"PASTE_ID","variant":"8 GB / 256 GB","quantity":1}]}'

# A sold-out variant (409): change the variant to "12 GB / 256 GB" (stock 0)
# A bad pincode (400): change the pincode to "4110"`;

export const nodejsMarketplaceLesson: Lesson = {
  title: "Marketplace: React + Express + MongoDB",
  subtitle: "An Amazon-style store with electronics, gadgets, clothing and home: variants, filters, reviews, cart and orders.",

  // 1. What is it?
  whatIs: {
    summary:
      "A marketplace sells very different things in one place: phones with storage options, TVs in three screen sizes, " +
      "T-shirts from S to XL, pressure cookers by capacity. Each option needs its own price and stock. Shoppers filter by brand, " +
      "rating and delivery speed, read the specifications, trust the reviews, and expect the cart and checkout to just work. " +
      "In this lesson you build Kartova, a store with four departments, from the MongoDB models to the order confirmation page.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg",
      alt: "MongoDB logo",
      caption: "Products with priced variants, reviews and orders, stored in MongoDB",
    },
    overview: {
      src: overviewDiagram,
      alt: "Marketplace: Shopper, then React, then Express API, then MongoDB. Below: the steps for filter, pick a variant, review, order.",
    },
    terms: [
      { term: "Department", meaning: "A top-level category: Electronics, Gadgets, Clothing, Home & Kitchen. Each has sub-categories (Mobiles, Laptops…)." },
      { term: "Variant", meaning: "One buyable option of a product: \"8 GB / 128 GB\", \"55 inch\", \"M\". Each has its own price, MRP and stock." },
      { term: "\"From\" price", meaning: "The cheapest variant's price, stored on the product so lists can filter and sort by it." },
      { term: "MRP vs price", meaning: "MRP is the maximum retail price (shown crossed out); price is what the customer pays. The difference is the discount." },
      { term: "Specifications", meaning: "Name/value rows (Battery: 5000 mAh) stored as an array of small documents." },
      { term: "Facet filter", meaning: "A filter built from the data itself, like the brand list (the distinct brands in this department)." },
      { term: "$in", meaning: "MongoDB operator: match any value in a list. brand=Zentra,Novix → { brand: { $in: [\"Zentra\", \"Novix\"] } }." },
      { term: "Referenced document", meaning: "Reviews live in their own collection and point to the product by id, instead of being stored inside it." },
      { term: "Atomic update", meaning: "One database operation that checks and changes in a single step, so two buyers can't both take the last piece." },
      { term: "React Context", meaning: "Shares data (the cart, the catalog) with every component without passing props down." },
    ],
    problemStatement:
      "Build an online marketplace with four departments: Electronics, Gadgets, Clothing and Home & Kitchen. Shoppers browse each " +
      "department, filter by sub-category, several brands, minimum rating, price and fast delivery, search, sort and page through results. " +
      "A product has variants with their own prices and stock, highlights, a specs table and customer reviews; shoppers can write a review, " +
      "which updates the product's average rating. They add items to a cart that survives a refresh and place a cash-on-delivery order. " +
      "The store must never sell more than it has, never trust prices sent by the browser, and keep every order's details even if a product changes later.",
    goals: [
      "Model products with priced variants, specs and a computed \"from\" price in Mongoose",
      "Turn a URL query string into a safe MongoDB filter: $in for brands, $gte for rating, sorting and pagination",
      "Store reviews in their own collection and update an average atomically with a pipeline update",
      "Place orders with server-side prices and atomic per-variant stock reservation (and undo on failure)",
      "Build a multi-page React store with React Router, filters in the URL and Context for the cart",
      "Return clear status codes: 200, 201, 400, 404 and 409",
    ],
    statusCodes: [200, 201, 400, 404, 409, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The CRUD + MongoDB lesson",
      why: "Same Express layers, Mongoose models and error handler. This lesson adds real store rules on top.",
    },
    {
      name: "React basics: components, props, state, useEffect",
      why: "The frontend has 7 pages and about 20 components. Context and React Router are explained as we go.",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the API and the React dev server. The API uses Node's built-in --env-file and --watch.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "A MongoDB database",
      why: "A local install, Docker, or a free MongoDB Atlas cluster: you only need its connection string.",
      link: "https://www.mongodb.com/try/download/community",
    },
    {
      name: "curl, Postman or Thunder Client",
      why: "To test the API before building the pages.",
      check: "curl --version",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Browsing is read-only and fast: the URL holds the filters, the API turns them into one MongoDB query. " +
      "Reviews are read page by page and update the product's average. Placing an order is where the rules live: " +
      "the server re-reads prices, reserves stock variant by variant, then saves.",
    nodes: [
      { id: "user", label: "Shopper", icon: "🧑" },
      { id: "ui", label: "React pages", icon: "⚛️" },
      { id: "cart", label: "Cart (Context + localStorage)", icon: "🛒" },
      { id: "api", label: "Express routes", icon: "🚦" },
      { id: "service", label: "Services", icon: "⚙️" },
      { id: "db", label: "MongoDB", icon: "🍃" },
    ],
    flows: [
      {
        name: "Filter by brand and rating",
        steps: [
          { from: "user", to: "ui", label: "Opens Electronics: the filters panel asks GET /api/brands?category=electronics." },
          { from: "service", to: "db", label: "Product.distinct(\"brand\", { category }) → [\"Lumora\", \"Novix\", \"Sonique\", …]." },
          { from: "user", to: "ui", label: "Ticks Zentra and Lumora, picks 4★ & up: the URL becomes ?brand=Zentra,Lumora&minRating=4." },
          { from: "ui", to: "api", label: "GET /api/products?category=electronics&brand=Zentra,Lumora&minRating=4" },
          { from: "api", to: "service", label: "parseProductQuery checks every value (unknown → 400) and builds the filter." },
          { from: "service", to: "db", label: "find({ category, brand: { $in: [...] }, rating: { $gte: 4 } }).sort().skip().limit(12)" },
          { from: "api", to: "ui", label: "200 { items, page, total, totalPages }: cards with their \"from\" price." },
        ],
      },
      {
        name: "Pick a variant, add to cart",
        steps: [
          { from: "user", to: "ui", label: "Opens Zentra X5 5G: GET /api/products/zentra-x5-5g. The price shows ₹17,999 (cheapest)." },
          { from: "user", to: "ui", label: "Picks \"8 GB / 256 GB\": the price switches to that variant's ₹19,999." },
          { from: "ui", to: "user", label: "\"12 GB / 256 GB\" is crossed out (stock 0). \"Only 4 left\" would show at 3 or fewer." },
          { from: "ui", to: "cart", label: "addItem() adds the line, or raises its quantity, up to min(stock, 5)." },
          { from: "cart", to: "ui", label: "Saved to localStorage; the header badge shows the new count." },
        ],
      },
      {
        name: "Write a review",
        steps: [
          { from: "user", to: "ui", label: "Picks 5 stars, writes a title and text, clicks Post review." },
          { from: "ui", to: "api", label: "POST /api/products/zentra-x5-5g/reviews { name, rating, title, comment }" },
          { from: "service", to: "db", label: "Review.create(...): schema rules → 400 with the first message if something is wrong." },
          { from: "service", to: "db", label: "Product.updateOne([{ $set: new average, ratingCount + 1 }]): one atomic step." },
          { from: "api", to: "ui", label: "201 → the list reloads page 1 with the new review and the new average." },
        ],
      },
      {
        name: "Place order (or 409)",
        steps: [
          { from: "user", to: "ui", label: "Fills the address on Checkout and clicks Confirm order." },
          { from: "ui", to: "api", label: "POST /api/orders with the customer and only { productId, variant, quantity } per line." },
          { from: "service", to: "db", label: "Loads the products: each variant's real price comes from here, never from the request." },
          { from: "service", to: "db", label: "For each line: updateOne where that variant has stock ≥ quantity, $inc stock by −quantity." },
          { from: "service", to: "db", label: "All reserved → order.save() with copied names and prices and the totals." },
          { from: "api", to: "ui", label: "201 → /orders/:id and the cart empties. If a line fails: earlier lines are put back, 409 with a clear message." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Two apps talk over HTTP. The backend has the same layers as the CRUD lessons, plus a constants file that is the single " +
      "source of truth for the departments. Reviews get their own collection because one product can have thousands of them. " +
      "The frontend has pages, a small set of components used everywhere, and two Contexts: the catalog and the cart.",
    layers: [
      {
        name: "Frontend: pages (React Router)",
        description: "One page per URL, inside a shared Layout.",
        items: ["HomePage", "ShopPage", "ProductPage", "CartPage", "CheckoutPage", "OrderPage", "NotFoundPage"],
      },
      {
        name: "Frontend: components",
        description: "Each one written once and used wherever it's needed.",
        items: ["Button, TextField, Alert, StatusMessage", "ProductCard, ProductGrid, PriceTag, ProductImage", "FiltersPanel, Pagination, VariantSelector, QuantityStepper", "OrderSummary, SpecsTable, Reviews, ReviewForm"],
      },
      {
        name: "Frontend: state and API",
        description: "Shared data and the only code that knows the API URL.",
        items: ["CatalogProvider (GET /catalog once)", "CartProvider (cart + localStorage)", "useApi (every GET)", "orderApi, reviewApi (POSTs)"],
      },
      {
        name: "Express: routes + middleware",
        description: "Matches URLs, checks ids, parses JSON (max 20 kb).",
        items: ["catalog.routes.js", "order.routes.js", "validateId", "cors", "express.json"],
      },
      {
        name: "Controllers + query parsing",
        description: "Speak HTTP; parseProductQuery turns ?filters into a safe Mongo filter.",
        items: ["catalog.controller.js", "review.controller.js", "order.controller.js", "parseProductQuery.js"],
      },
      {
        name: "Services",
        description: "Business rules: paging, brands, reviews and averages, prices, stock, totals.",
        items: ["product.service.js", "brand.service.js", "review.service.js", "order.service.js"],
      },
      {
        name: "Database: MongoDB",
        description: "Three collections.",
        items: ["products (variants: [{ label, price, mrp, stock }], specs, highlights)", "reviews (product ref)", "orders (copied items + totals)"],
      },
    ],
    scenarios: [
      {
        title: "Several brands at once",
        given: "The 28 sample products are seeded.",
        steps: ["Open Electronics", "Tick Zentra and Lumora", "Press the browser's Back button"],
        result: "Only Zentra and Lumora products. Back removes Lumora again, because the filters are in the URL.",
      },
      {
        title: "Price follows the variant",
        given: "Zentra X5 5G has 128 GB at ₹17,999 and 256 GB at ₹19,999.",
        steps: ["Open the phone", "Pick 8 GB / 256 GB", "Add to cart and place the order"],
        result: "The page and the cart show ₹19,999, and the order total uses ₹19,999 from the database.",
      },
      {
        title: "Only one option",
        given: "Chargex 65W GaN Fast Charger has a single variant.",
        steps: ["Open it"],
        result: "No selector is shown; the only variant is already picked, so Add to cart works at once.",
      },
      {
        title: "Sold-out variant",
        given: "The 12 GB / 256 GB phone has stock 0.",
        steps: ["Open the phone", "POST /api/orders for that variant"],
        result: "The option is crossed out and can't be picked. The API answers 409 \"Zentra X5 5G is sold out in storage 12 GB / 256 GB.\"",
      },
      {
        title: "Write a review",
        given: "The phone has 2 reviews.",
        steps: ["Post a 5★ review"],
        result: "201. The list shows it first, ratingCount goes up by 1 and the average moves towards 5.",
      },
      {
        title: "Bad review",
        given: "Any product.",
        steps: ["POST a review with rating 9"],
        result: "400 \"Rating must be between 1 and 5.\" No review is saved and the average doesn't change.",
      },
      {
        title: "Free delivery from ₹499",
        given: "The cart holds one ₹349 kids' tee.",
        steps: ["Open the cart"],
        result: "Delivery ₹40. Add one more and delivery becomes FREE (₹698 ≥ ₹499). The rules come from catalog.js, not from the React code.",
      },
      {
        title: "Fake price from the browser",
        given: "Someone edits the request to send price: 1.",
        steps: ["POST /api/orders with an extra \"price\": 1 on an item"],
        result: "The order is saved with the real variant price from the database; the extra field is ignored.",
      },
    ],
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram goes left → right: React pages and components, the HTTP layer, controllers and services, then the models. " +
      "The sequence diagrams show the two requests with the most rules: posting a review, and placing an order with stock reservation.",
    classDiagram: {
      classes: [
        {
          id: "productPage",
          name: "ProductView",
          stereotype: "page",
          attributes: ["- selected: string | null", "- variant: Variant | undefined"],
          methods: ["- handleAdd(): void"],
          col: 0,
          row: 0,
        },
        {
          id: "reviews",
          name: "Reviews",
          stereotype: "component",
          attributes: ["- page: number", "- version: number"],
          methods: ["useApi<ReviewPage>(`/products/:slug/reviews?page&v`)"],
          col: 0,
          row: 1,
        },
        {
          id: "checkout",
          name: "CheckoutPage",
          stereotype: "page",
          attributes: ["- customer: Customer", "- error: string"],
          methods: ["- handleSubmit(event): Promise<void>"],
          col: 0,
          row: 2,
        },
        {
          id: "cart",
          name: "CartProvider",
          stereotype: "context",
          attributes: ["- items: CartItem[]", "+ count, totals"],
          methods: ["+ addItem(item, quantity)", "+ setQuantity(productId, variant, n)", "+ removeItem(productId, variant)", "+ clear()"],
          col: 1,
          row: 0,
        },
        {
          id: "reviewApi",
          name: "reviewApi",
          stereotype: "frontend service",
          attributes: [],
          methods: ["+ add(slug, input): Promise<Review>"],
          col: 1,
          row: 1,
        },
        {
          id: "orderApi",
          name: "orderApi",
          stereotype: "frontend service",
          attributes: [],
          methods: ["+ place(input): Promise<Order>"],
          col: 1,
          row: 2,
        },
        {
          id: "reviewCtl",
          name: "reviewController",
          stereotype: "controller",
          attributes: [],
          methods: ["+ listBrands(req, res)", "+ listReviews(req, res)", "+ createReview(req, res) → 201"],
          col: 2,
          row: 1,
        },
        {
          id: "orderCtl",
          name: "orderController",
          stereotype: "controller",
          attributes: [],
          methods: ["+ create(req, res) → 201", "+ getOne(req, res)"],
          col: 2,
          row: 2,
        },
        {
          id: "reviewSvc",
          name: "reviewService",
          stereotype: "service",
          attributes: ["- PAGE_SIZE = 5"],
          methods: ["+ listForProduct(slug, page)", "+ addReview(slug, input): Review"],
          col: 3,
          row: 1,
        },
        {
          id: "orderSvc",
          name: "orderService",
          stereotype: "service",
          attributes: [],
          methods: ["- readItems(items)", "- reserve(line) / release(line)", "+ calculateTotals(items)", "+ placeOrder({ customer, items })"],
          col: 3,
          row: 2,
        },
        {
          id: "product",
          name: "Product",
          stereotype: "Mongoose model",
          attributes: [
            "name, slug, brand, description",
            "highlights, specs: [{ name, value }]",
            "variantType, variants: [{ label, price, mrp, stock }]",
            "price, mrp, discountPercent (cheapest variant)",
            "fastDelivery, rating, ratingCount",
          ],
          methods: ["pre(\"validate\"): price ≤ mrp, copy cheapest"],
          col: 4,
          row: 0,
        },
        {
          id: "review",
          name: "Review",
          stereotype: "Mongoose model",
          attributes: ["product: ObjectId (ref)", "name, rating (1–5), title, comment"],
          methods: [],
          col: 4,
          row: 1,
        },
        {
          id: "order",
          name: "Order",
          stereotype: "Mongoose model",
          attributes: ["customer { name, phone, address, city, pincode }", "items: [copied name, variant, qty, price]", "mrpTotal, discount, deliveryFee, total"],
          methods: [],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "productPage", to: "cart", kind: "uses", label: "addItem()" },
        { from: "productPage", to: "reviews", kind: "has", label: "renders" },
        { from: "reviews", to: "reviewApi", kind: "uses", label: "ReviewForm → add()" },
        { from: "checkout", to: "orderApi", kind: "uses", label: "place()" },
        { from: "reviewApi", to: "reviewCtl", kind: "uses", label: "HTTP POST" },
        { from: "orderApi", to: "orderCtl", kind: "uses", label: "HTTP POST" },
        { from: "reviewCtl", to: "reviewSvc", kind: "uses", label: "calls" },
        { from: "orderCtl", to: "orderSvc", kind: "uses", label: "calls" },
        { from: "reviewSvc", to: "review", kind: "uses", label: "find / create" },
        { from: "reviewSvc", to: "product", kind: "uses", label: "pipeline updateOne" },
        { from: "orderSvc", to: "product", kind: "uses", label: "reserve ($inc)" },
        { from: "orderSvc", to: "order", kind: "uses", label: "validate + save" },
        { from: "review", to: "product", kind: "has", label: "product (ref)" },
      ],
    },
    sequences: [
      {
        name: "Post a review (201)",
        participants: [
          { id: "form", label: "ReviewForm" },
          { id: "ctl", label: "reviewController" },
          { id: "svc", label: "reviewService" },
          { id: "review", label: "Review" },
          { id: "product", label: "Product" },
        ],
        messages: [
          { from: "form", to: "ctl", label: "POST /api/products/:slug/reviews { name, rating, title, comment }" },
          { from: "ctl", to: "svc", label: "addReview(slug, { name, rating, title, comment })" },
          { from: "svc", to: "product", label: "findBySlug(slug)" },
          { from: "product", to: "svc", label: "product (or 404)", reply: true },
          { from: "svc", to: "review", label: "Review.create({ product: id, ... })" },
          { from: "review", to: "svc", label: "review (or ValidationError → 400)", reply: true },
          { from: "svc", to: "product", label: "updateOne([{ $set: { rating: (avg×n + r)/(n+1), ratingCount: n+1 } }])" },
          { from: "svc", to: "ctl", label: "review", reply: true },
          { from: "ctl", to: "form", label: "201 → onAdded(): page 1, version + 1", reply: true },
        ],
      },
      {
        name: "Place an order (201, or 409 with undo)",
        participants: [
          { id: "checkout", label: "CheckoutPage" },
          { id: "ctl", label: "orderController" },
          { id: "svc", label: "orderService" },
          { id: "product", label: "Product" },
          { id: "order", label: "Order" },
        ],
        messages: [
          { from: "checkout", to: "ctl", label: "POST /api/orders { customer, items: [{ productId, variant, quantity }] }" },
          { from: "ctl", to: "svc", label: "placeOrder({ customer, items })" },
          { from: "svc", to: "svc", label: "readItems(): check shape, merge duplicates" },
          { from: "svc", to: "product", label: "find({ _id: { $in: ids } })" },
          { from: "product", to: "svc", label: "products with each variant's real price", reply: true },
          { from: "svc", to: "order", label: "new Order(...).validate()" },
          { from: "svc", to: "product", label: "reserve(line): updateOne($elemMatch { label, stock ≥ qty }, $inc −qty)" },
          { from: "product", to: "svc", label: "modifiedCount 1 (or 0 → release() all, throw 409)", reply: true },
          { from: "svc", to: "order", label: "order.save()" },
          { from: "ctl", to: "checkout", label: "201 Order → navigate(/orders/:id), clear cart", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Never trust the client", how: "The browser sends only ids, variants and quantities. Prices, totals and stock always come from the database." },
      { principle: "Store what you filter by", how: "The cheapest variant's price is copied to product.price in pre(\"validate\"), so price filters and sorts can use an index." },
      { principle: "Reference, don't embed, unbounded data", how: "Reviews grow without limit, so they get their own collection; the product keeps only the rating summary." },
      { principle: "Atomic read-modify-write", how: "Stock is checked and taken in one updateOne; the new average is computed inside one pipeline update. Two requests at once can't overwrite each other." },
      { principle: "Compensating action", how: "If a later order line fails, release() puts back what was already reserved. (A MongoDB transaction is the next step, but needs a replica set.)" },
      { principle: "Snapshot data in orders", how: "Each order item copies the name, variant and price, so changing a product never rewrites history." },
      { principle: "Single source of truth", how: "constants/catalog.js defines departments, sorts and delivery rules; the API serves them and the UI reads them." },
      { principle: "One component per job", how: "Button, TextField, Alert, Pagination and PriceTag are written once and used on every page that needs them." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
      { name: "MongoDB", version: "7+ (local, Docker or Atlas)", why: "Stores products, reviews and orders", link: "https://www.mongodb.com/try/download/community" },
      { name: "MongoDB Compass (optional)", version: "latest", why: "See the collections, and watch stock and ratings change", link: "https://www.mongodb.com/products/tools/compass" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
    ],
    dependencies: [
      { name: "express", kind: "dependency", why: "Backend: routes, middleware and JSON responses" },
      { name: "mongoose", kind: "dependency", why: "Backend: schemas, validation, queries and updates on MongoDB" },
      { name: "cors", kind: "dependency", why: "Backend: allow the React app (port 5173) to call the API" },
      { name: "react-router-dom", kind: "dependency", why: "Frontend: pages, URL params and search params" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: from the Vite react-ts template" },
    ],
    databaseNote: (
      <>
        <b>Any MongoDB works: you only need its connection string.</b> A local{" "}
        <a href="https://www.mongodb.com/try/download/community" target="_blank" rel="noreferrer">
          MongoDB Community Server
        </a>{" "}
        uses <code>mongodb://localhost:27017/marketplace</code>. With a free MongoDB Atlas cluster, paste its{" "}
        <code>mongodb+srv://…</code> string into <code>MONGODB_URI</code> instead.
      </>
    ),
    commands: [
      { label: "Create the project folder", command: "mkdir marketplace\ncd marketplace" },
      { label: "Create the backend and install its 3 dependencies", command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express cors mongoose" },
      {
        label: "Create the frontend (from the marketplace folder) and add React Router",
        command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install\nnpm install react-router-dom",
      },
    ],
    note: "No collections to create: MongoDB creates products, reviews and orders on the first insert. npm run seed fills the store with 28 products and 8 reviews.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "The backend uses the CRUD lesson's layers and adds constants, data and a seed script. " +
        "The frontend grows into pages, a small set of components that every page shares, and two Contexts.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `marketplace/
├── backend/
│   ├── .env, package.json
│   └── src/
│       ├── config/          env.js, db.js
│       ├── constants/       catalog.js        ← departments, sorts, delivery rules
│       ├── models/          product.model.js, review.model.js, order.model.js
│       ├── data/            products.js       ← 28 products + 8 reviews
│       ├── scripts/         seed.js
│       ├── utils/           HttpError.js, parseProductQuery.js
│       ├── services/        product, brand, review, order
│       ├── controllers/     catalog, review, order
│       ├── middlewares/     validateId.js, errorHandler.js
│       ├── routes/          catalog.routes.js, order.routes.js
│       ├── app.js, server.js
└── frontend/
    ├── .env
    └── src/
        ├── types/           catalog.ts, review.ts, cart.ts, order.ts
        ├── services/        apiClient.ts, orderApi.ts, reviewApi.ts
        ├── hooks/           useApi.ts
        ├── catalog/         CatalogContext, CatalogProvider, useCatalog
        ├── cart/            CartContext, CartProvider, useCart, cartStorage, cartTotals
        ├── utils/           formatPrice.ts, priceRanges.ts
        ├── components/      Layout, Header, ProductCard, FiltersPanel, VariantSelector, SpecsTable, Reviews, …
        ├── pages/           Home, Shop, Product, Cart, Checkout, Order, NotFound
        └── router.tsx, App.tsx, main.tsx, index.css`,
        },
      ],
    },
    {
      title: "Backend: scripts and settings",
      description:
        "Three scripts: dev (restarts on save), start, and seed. The .env holds the connection string; the database name at the end (marketplace) is created automatically.",
      files: [
        { file: "backend/package.json", language: "json", code: packageJsonSrc },
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/src/config/env.js", language: "js", code: envSrc },
        { file: "backend/src/config/db.js", language: "js", code: dbSrc },
      ],
      tip: "Add .env and node_modules to .gitignore so your connection string never reaches GitHub.",
    },
    {
      title: "Backend: the catalog constants",
      description:
        "One file decides the store's shape: four departments with their sub-categories and icons, the allowed sorts, and the delivery rules. " +
        "The models, the query parser, the order service and GET /api/catalog all read from here, so nothing is written twice.",
      files: [{ file: "backend/src/constants/catalog.js", language: "js", code: catalogConstSrc }],
      tip: "Every sort ends with _id. Without a tie-breaker, products with the same price can swap places between pages.",
    },
    {
      title: "Backend: the Product model (priced variants)",
      description:
        "Each variant ({ label, price, mrp, stock }) has its own price and stock; variantType tells the UI what to call them (Storage, Screen size, Size…). " +
        "A custom validator makes sure the sub-category belongs to the department. pre(\"validate\") checks every variant's price ≤ MRP, then copies the " +
        "cheapest one to product.price, mrp and discountPercent: the \"from\" price used by lists, filters and sorting.",
      files: [{ file: "backend/src/models/product.model.js", language: "js", code: productModelSrc }],
    },
    {
      title: "Backend: the Review and Order models",
      description:
        "Reviews are stored in their own collection and point to the product; every field has a clear message. " +
        "An order copies each item's name, variant and price at checkout, so yesterday's order still shows what the customer paid. " +
        "The customer's phone and pincode are checked with Indian formats.",
      files: [
        { file: "backend/src/models/review.model.js", language: "js", code: reviewModelSrc },
        { file: "backend/src/models/order.model.js", language: "js", code: orderModelSrc },
      ],
      tip: "Embedding reviews inside the product would make every product read carry all its reviews, and could hit MongoDB's 16 MB document limit.",
    },
    {
      title: "Backend: sample data and the seed script",
      description:
        "28 products (2 per sub-category) with made-up brands, and 8 reviews attached by slug. Some variants have only 1–2 pieces or 0, so you can see " +
        "\"Only 2 left\" and sold-out options. The seed uses Product.create (not insertMany) so the price hook runs, then maps each review's slug to the new product id.",
      files: [
        { file: "backend/src/data/products.js", language: "js", code: productsDataSrc },
        { file: "backend/src/scripts/seed.js", language: "js", code: seedSrc },
      ],
      command: "npm run seed",
      tip: "You should see \"✅ Seeded 28 products and 8 reviews\". Run it again any time to reset stock and reviews.",
    },
    {
      title: "Backend: from query string to MongoDB filter",
      description:
        "parseProductQuery is the gatekeeper for the shop page. It accepts only known departments, sub-categories and sorts (anything else is a 400), " +
        "turns brand=A,B into $in (at most 10 names), minRating into $gte, fastDelivery=true into a match, a price range into $gte/$lte, " +
        "and escapes search text so it is never run as a regex.",
      files: [
        { file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc },
        { file: "backend/src/utils/parseProductQuery.js", language: "js", code: parseQuerySrc },
      ],
    },
    {
      title: "Backend: products, brands and reviews",
      description:
        "productService pages the results: skip (page − 1) × limit, take limit, and count the total in parallel. brandService uses distinct to list " +
        "a department's brands. reviewService pages the reviews and adds one: Review.create checks the input, then a pipeline updateOne computes the " +
        "new average from the stored one, inside the database.",
      files: [
        { file: "backend/src/services/product.service.js", language: "js", code: productServiceSrc },
        { file: "backend/src/services/brand.service.js", language: "js", code: brandServiceSrc },
        { file: "backend/src/services/review.service.js", language: "js", code: reviewServiceSrc },
      ],
    },
    {
      title: "Backend: the order service (the heart of the store)",
      description:
        "Read it top to bottom: check the cart's shape → load real products → build and validate the order with each variant's price → reserve stock line by line → save. " +
        "reserve() is ONE updateOne that only matches when that variant still has enough stock, and decrements it in the same step. " +
        "If any line fails, release() puts back what was taken, and the shopper gets a 409 with a clear message.",
      files: [{ file: "backend/src/services/order.service.js", language: "js", code: orderServiceSrc }],
      tip: "Why not read the stock, check it in JavaScript, then save? Between your read and your save, another order can take the last piece. The atomic update closes that gap.",
    },
    {
      title: "Backend: controllers, middleware and routes",
      description:
        "Controllers stay tiny: read the request, call a service, pick the status code. createReview passes on only the fields a client may set. " +
        "The error handler turns Mongoose validation errors into a 400 with the first message.",
      files: [
        { file: "backend/src/controllers/catalog.controller.js", language: "js", code: catalogControllerSrc },
        { file: "backend/src/controllers/review.controller.js", language: "js", code: reviewControllerSrc },
        { file: "backend/src/controllers/order.controller.js", language: "js", code: orderControllerSrc },
        { file: "backend/src/middlewares/validateId.js", language: "js", code: validateIdSrc },
        { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
        { file: "backend/src/routes/catalog.routes.js", language: "js", code: catalogRoutesSrc },
        { file: "backend/src/routes/order.routes.js", language: "js", code: orderRoutesSrc },
      ],
    },
    {
      title: "Backend: build and start the app",
      description: "CORS and JSON first (with a 20 kb limit: a cart is small), then routes, then 404 and errors.",
      files: [
        { file: "backend/src/app.js", language: "js", code: appSrc },
        { file: "backend/src/server.js", language: "js", code: serverSrc },
      ],
      command: "npm run dev",
    },
    {
      title: "Backend: test the API with curl",
      description: "Test every rule before writing any React. Compare the answers with the HLD scenarios.",
      files: [{ file: "Terminal", language: "bash", code: CURL_TESTS }],
      tip: "On Windows PowerShell, use curl.exe instead of curl, or send the same requests from Postman / Thunder Client.",
    },
    {
      title: "Frontend: settings and types",
      description:
        "The types mirror the API's JSON exactly. A CartItem keeps a copy of what the cart needs to show (name, variant, price), " +
        "plus maxQuantity so the stepper can't go above the stock.",
      files: [
        { file: "frontend/.env", language: "ini", code: FRONTEND_ENV },
        { file: "frontend/src/types/catalog.ts", language: "ts", code: catalogTypesSrc },
        { file: "frontend/src/types/review.ts", language: "ts", code: reviewTypesSrc },
        { file: "frontend/src/types/cart.ts", language: "ts", code: cartTypesSrc },
        { file: "frontend/src/types/order.ts", language: "ts", code: orderTypesSrc },
      ],
    },
    {
      title: "Frontend: talking to the API",
      description:
        "request() is the one helper that knows the API URL. useApi(path) handles every GET with loading and error, and remembers which path each " +
        "answer belongs to: if you click filters quickly, a slow old answer can never replace the new one. orderApi and reviewApi are the two POSTs.",
      files: [
        { file: "frontend/src/services/apiClient.ts", language: "ts", code: apiClientSrc },
        { file: "frontend/src/services/orderApi.ts", language: "ts", code: orderApiSrc },
        { file: "frontend/src/services/reviewApi.ts", language: "ts", code: reviewApiSrc },
        { file: "frontend/src/hooks/useApi.ts", language: "ts", code: useApiSrc },
      ],
    },
    {
      title: "Frontend: the catalog Context",
      description:
        "CatalogProvider loads GET /api/catalog once, then shares it with every component. The header, home page, filters and cart all read " +
        "the store name, departments, icons and delivery rules from it.",
      files: [
        { file: "frontend/src/catalog/CatalogContext.ts", language: "ts", code: catalogContextSrc },
        { file: "frontend/src/catalog/CatalogProvider.tsx", language: "tsx", code: catalogProviderSrc },
        { file: "frontend/src/catalog/useCatalog.ts", language: "ts", code: useCatalogSrc },
      ],
    },
    {
      title: "Frontend: the cart Context",
      description:
        "CartProvider keeps the cart in state and saves it to localStorage after every change. Adding the same product and variant raises the " +
        "quantity instead of adding a line; quantities stay between 1 and maxQuantity. cartTotals uses the same rules as the server, for display only.",
      files: [
        { file: "frontend/src/cart/CartContext.ts", language: "ts", code: cartContextSrc },
        { file: "frontend/src/cart/CartProvider.tsx", language: "tsx", code: cartProviderSrc },
        { file: "frontend/src/cart/useCart.ts", language: "ts", code: useCartSrc },
        { file: "frontend/src/cart/cartStorage.ts", language: "ts", code: cartStorageSrc },
        { file: "frontend/src/cart/cartTotals.ts", language: "ts", code: cartTotalsSrc },
        { file: "frontend/src/utils/formatPrice.ts", language: "ts", code: formatPriceSrc },
      ],
    },
    {
      title: "Frontend: the basic components",
      description:
        "Write these once and use them everywhere: every button in the app is Button, every input is TextField, every error is Alert. " +
        "ProductImage draws a placeholder (the product's colour and its sub-category icon), so the project needs no image hosting. " +
        "PriceTag shows the price, the crossed-out MRP and the discount.",
      files: [
        { file: "frontend/src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "frontend/src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "frontend/src/components/TextField/TextField.tsx", language: "tsx", code: textFieldSrc },
        { file: "frontend/src/components/Alert/Alert.tsx", language: "tsx", code: alertSrc },
        { file: "frontend/src/components/StatusMessage/StatusMessage.tsx", language: "tsx", code: statusMessageSrc },
        { file: "frontend/src/components/ProductImage/ProductImage.tsx", language: "tsx", code: productImageSrc },
        { file: "frontend/src/components/ProductImage/ProductImage.module.css", language: "css", code: productImageCssSrc },
        { file: "frontend/src/components/PriceTag/PriceTag.tsx", language: "tsx", code: priceTagSrc },
      ],
      tip: "Every component also has its own .module.css next to it; the full set is in the demo folder.",
    },
    {
      title: "Frontend: product cards, filters and paging",
      description:
        "ProductCard links the whole card to the product page. FiltersPanel loads the brands with useApi and only reports changes; the shop page keeps the values. " +
        "Pagination hides itself when everything fits on one page, and the reviews list uses it too.",
      files: [
        { file: "frontend/src/components/ProductCard/ProductCard.tsx", language: "tsx", code: productCardSrc },
        { file: "frontend/src/components/ProductCard/ProductCard.module.css", language: "css", code: productCardCssSrc },
        { file: "frontend/src/components/ProductGrid/ProductGrid.tsx", language: "tsx", code: productGridSrc },
        { file: "frontend/src/utils/priceRanges.ts", language: "ts", code: priceRangesSrc },
        { file: "frontend/src/components/FiltersPanel/FiltersPanel.tsx", language: "tsx", code: filtersPanelSrc },
        { file: "frontend/src/components/FiltersPanel/FiltersPanel.module.css", language: "css", code: filtersPanelCssSrc },
        { file: "frontend/src/components/Pagination/Pagination.tsx", language: "tsx", code: paginationSrc },
      ],
    },
    {
      title: "Frontend: variants, quantity and the price summary",
      description:
        "VariantSelector shows the options (storage, screen size, size, colour) and disables sold-out ones. QuantityStepper never goes below 1 or above the stock. " +
        "OrderSummary is used by the cart, checkout and order pages.",
      files: [
        { file: "frontend/src/components/VariantSelector/VariantSelector.tsx", language: "tsx", code: variantSelectorSrc },
        { file: "frontend/src/components/VariantSelector/VariantSelector.module.css", language: "css", code: variantSelectorCssSrc },
        { file: "frontend/src/components/QuantityStepper/QuantityStepper.tsx", language: "tsx", code: quantityStepperSrc },
        { file: "frontend/src/components/OrderSummary/OrderSummary.tsx", language: "tsx", code: orderSummarySrc },
      ],
    },
    {
      title: "Frontend: specs, reviews and the review form",
      description:
        "Three sections for the product page. Reviews pages through the list with Pagination. After a new review it bumps a version number in the URL, " +
        "so useApi loads the list and the new average again. ReviewForm is built from TextField, Button and Alert.",
      files: [
        { file: "frontend/src/components/SpecsTable/SpecsTable.tsx", language: "tsx", code: specsTableSrc },
        { file: "frontend/src/components/SpecsTable/SpecsTable.module.css", language: "css", code: specsTableCssSrc },
        { file: "frontend/src/components/Reviews/Reviews.tsx", language: "tsx", code: reviewsSrc },
        { file: "frontend/src/components/Reviews/Reviews.module.css", language: "css", code: reviewsCssSrc },
        { file: "frontend/src/components/ReviewForm/ReviewForm.tsx", language: "tsx", code: reviewFormSrc },
        { file: "frontend/src/components/ReviewForm/ReviewForm.module.css", language: "css", code: reviewFormCssSrc },
      ],
    },
    {
      title: "Frontend: header, layout and routes",
      description:
        "Header shows the departments from the catalog (NavLink highlights the current one), a search box and the cart count. " +
        "Layout wraps every page; router.tsx maps each URL to a page; App.tsx puts the Contexts around the router.",
      files: [
        { file: "frontend/src/components/Header/Header.tsx", language: "tsx", code: headerSrc },
        { file: "frontend/src/components/Layout/Layout.tsx", language: "tsx", code: layoutSrc },
        { file: "frontend/src/router.tsx", language: "tsx", code: routerSrc },
        { file: "frontend/src/App.tsx", language: "tsx", code: appTsxSrc },
        { file: "frontend/src/index.css", language: "css", code: indexCssSrc },
      ],
    },
    {
      title: "Frontend: the home page",
      description: "Department cards with quick links to each sub-category, and the four biggest discounts (sort=discount&limit=4).",
      files: [{ file: "frontend/src/pages/HomePage/HomePage.tsx", language: "tsx", code: homePageSrc }],
    },
    {
      title: "Frontend: the shop page (filters in the URL)",
      description:
        "useSearchParams reads and writes the filters in the URL. The page builds the API path from them, and useApi reloads whenever it changes. " +
        "Changing a filter or the sort removes ?page, so you always start at page 1. key={category} gives a new department a fresh filters panel.",
      files: [
        { file: "frontend/src/pages/ShopPage/ShopPage.tsx", language: "tsx", code: shopPageSrc },
        { file: "frontend/src/pages/ShopPage/ShopPage.module.css", language: "css", code: shopPageCssSrc },
        { file: "frontend/src/pages/NotFoundPage/NotFoundPage.tsx", language: "tsx", code: notFoundPageSrc },
      ],
      tip: "Try it: tick two brands, go to page 2, copy the URL into a new tab. You land on exactly the same results.",
    },
    {
      title: "Frontend: the product page",
      description:
        "key={slug} gives each product a fresh component, so an option picked on one product never carries over. PriceTag shows the selected " +
        "variant's price, or the \"from\" price before a choice. A product with one variant has it picked already and hides the selector. " +
        "Then highlights, specs and reviews.",
      files: [{ file: "frontend/src/pages/ProductPage/ProductPage.tsx", language: "tsx", code: productPageSrc }],
    },
    {
      title: "Frontend: cart, checkout and order confirmation",
      description:
        "Checkout validates with the same messages as the server, sends only ids, variants and quantities, and empties the cart only after a 201. " +
        "On a 409 the server's message is shown and the cart is kept. The order page loads the order from the API, so a refresh still works.",
      files: [
        { file: "frontend/src/pages/CartPage/CartPage.tsx", language: "tsx", code: cartPageSrc },
        { file: "frontend/src/pages/CheckoutPage/CheckoutPage.tsx", language: "tsx", code: checkoutPageSrc },
        { file: "frontend/src/pages/OrderPage/OrderPage.tsx", language: "tsx", code: orderPageSrc },
      ],
    },
    {
      title: "Run both apps and test every scenario",
      description:
        "Keep the backend running (npm run dev in backend/), start the frontend, and open http://localhost:5173. Go through the HLD scenarios: " +
        "brands + Back, a priced variant, a single-option product, a sold-out option, a review, free delivery and an order. " +
        "Then open Compass and watch the stock, rating and ratingCount change.",
      command: "cd frontend\nnpm run dev",
      tip: "To see a 409 in the UI: put the last pieces of a variant in your cart, buy one of them from a second browser tab, then confirm the first order.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full marketplace (backend + frontend) in your own folder. It asks for your MongoDB " +
      "connection string, writes every file following this lesson's design, and tells you the commands to start it.",
    screenshots: [],
    skill: {
      name: "marketplace-nodejs",
      description:
        "Asks for your MongoDB URI (no installs), then builds the Express + Mongoose API with departments, priced variants, filters, reviews and stock-safe orders, and the React store with filters in the URL, product page, cart, checkout and order pages.",
      content: skillSrc,
    },
    nextSteps: [
      "Add sellers: a Seller model, \"Sold by\" on each product, and a seller filter.",
      "Allow one review per customer: add login (Authentication & RBAC lesson) and a unique index on { product, user }.",
      "Add a \"Customers also viewed\" row: products from the same sub-category, sorted by rating.",
      "Show a rating breakdown (how many 5★, 4★…) with an aggregation $group on reviews.",
      "Use a MongoDB transaction for placeOrder (needs a replica set or Atlas) instead of the manual release().",
    ],
  },
};

export default nodejsMarketplaceLesson;

import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/fashion-store/nodejs.svg";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/fashion-store-nodejs/SKILL.md?raw";

// Backend: demos/fashion-store/nodejs/backend
import packageJsonSrc from "../../demos/fashion-store/nodejs/backend/package.json?raw";
import envSrc from "../../demos/fashion-store/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/fashion-store/nodejs/backend/src/config/db.js?raw";
import catalogConstSrc from "../../demos/fashion-store/nodejs/backend/src/constants/catalog.js?raw";
import productModelSrc from "../../demos/fashion-store/nodejs/backend/src/models/product.model.js?raw";
import orderModelSrc from "../../demos/fashion-store/nodejs/backend/src/models/order.model.js?raw";
import productsDataSrc from "../../demos/fashion-store/nodejs/backend/src/data/products.js?raw";
import seedSrc from "../../demos/fashion-store/nodejs/backend/src/scripts/seed.js?raw";
import httpErrorSrc from "../../demos/fashion-store/nodejs/backend/src/utils/HttpError.js?raw";
import parseQuerySrc from "../../demos/fashion-store/nodejs/backend/src/utils/parseProductQuery.js?raw";
import productServiceSrc from "../../demos/fashion-store/nodejs/backend/src/services/product.service.js?raw";
import orderServiceSrc from "../../demos/fashion-store/nodejs/backend/src/services/order.service.js?raw";
import catalogControllerSrc from "../../demos/fashion-store/nodejs/backend/src/controllers/catalog.controller.js?raw";
import orderControllerSrc from "../../demos/fashion-store/nodejs/backend/src/controllers/order.controller.js?raw";
import validateIdSrc from "../../demos/fashion-store/nodejs/backend/src/middlewares/validateId.js?raw";
import errorHandlerSrc from "../../demos/fashion-store/nodejs/backend/src/middlewares/errorHandler.js?raw";
import catalogRoutesSrc from "../../demos/fashion-store/nodejs/backend/src/routes/catalog.routes.js?raw";
import orderRoutesSrc from "../../demos/fashion-store/nodejs/backend/src/routes/order.routes.js?raw";
import appSrc from "../../demos/fashion-store/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/fashion-store/nodejs/backend/src/server.js?raw";

// Frontend: demos/fashion-store/nodejs/frontend
import catalogTypesSrc from "../../demos/fashion-store/nodejs/frontend/src/types/catalog.ts?raw";
import cartTypesSrc from "../../demos/fashion-store/nodejs/frontend/src/types/cart.ts?raw";
import orderTypesSrc from "../../demos/fashion-store/nodejs/frontend/src/types/order.ts?raw";
import apiClientSrc from "../../demos/fashion-store/nodejs/frontend/src/services/apiClient.ts?raw";
import orderApiSrc from "../../demos/fashion-store/nodejs/frontend/src/services/orderApi.ts?raw";
import useApiSrc from "../../demos/fashion-store/nodejs/frontend/src/hooks/useApi.ts?raw";
import catalogContextSrc from "../../demos/fashion-store/nodejs/frontend/src/catalog/CatalogContext.ts?raw";
import catalogProviderSrc from "../../demos/fashion-store/nodejs/frontend/src/catalog/CatalogProvider.tsx?raw";
import useCatalogSrc from "../../demos/fashion-store/nodejs/frontend/src/catalog/useCatalog.ts?raw";
import cartContextSrc from "../../demos/fashion-store/nodejs/frontend/src/cart/CartContext.ts?raw";
import cartProviderSrc from "../../demos/fashion-store/nodejs/frontend/src/cart/CartProvider.tsx?raw";
import useCartSrc from "../../demos/fashion-store/nodejs/frontend/src/cart/useCart.ts?raw";
import cartStorageSrc from "../../demos/fashion-store/nodejs/frontend/src/cart/cartStorage.ts?raw";
import cartTotalsSrc from "../../demos/fashion-store/nodejs/frontend/src/cart/cartTotals.ts?raw";
import formatPriceSrc from "../../demos/fashion-store/nodejs/frontend/src/utils/formatPrice.ts?raw";
import priceRangesSrc from "../../demos/fashion-store/nodejs/frontend/src/utils/priceRanges.ts?raw";
import buttonSrc from "../../demos/fashion-store/nodejs/frontend/src/components/Button/Button.tsx?raw";
import textFieldSrc from "../../demos/fashion-store/nodejs/frontend/src/components/TextField/TextField.tsx?raw";
import alertSrc from "../../demos/fashion-store/nodejs/frontend/src/components/Alert/Alert.tsx?raw";
import statusMessageSrc from "../../demos/fashion-store/nodejs/frontend/src/components/StatusMessage/StatusMessage.tsx?raw";
import productImageSrc from "../../demos/fashion-store/nodejs/frontend/src/components/ProductImage/ProductImage.tsx?raw";
import productImageCssSrc from "../../demos/fashion-store/nodejs/frontend/src/components/ProductImage/ProductImage.module.css?raw";
import priceTagSrc from "../../demos/fashion-store/nodejs/frontend/src/components/PriceTag/PriceTag.tsx?raw";
import productCardSrc from "../../demos/fashion-store/nodejs/frontend/src/components/ProductCard/ProductCard.tsx?raw";
import productCardCssSrc from "../../demos/fashion-store/nodejs/frontend/src/components/ProductCard/ProductCard.module.css?raw";
import productGridSrc from "../../demos/fashion-store/nodejs/frontend/src/components/ProductGrid/ProductGrid.tsx?raw";
import filtersPanelSrc from "../../demos/fashion-store/nodejs/frontend/src/components/FiltersPanel/FiltersPanel.tsx?raw";
import paginationSrc from "../../demos/fashion-store/nodejs/frontend/src/components/Pagination/Pagination.tsx?raw";
import variantSelectorSrc from "../../demos/fashion-store/nodejs/frontend/src/components/VariantSelector/VariantSelector.tsx?raw";
import variantSelectorCssSrc from "../../demos/fashion-store/nodejs/frontend/src/components/VariantSelector/VariantSelector.module.css?raw";
import quantityStepperSrc from "../../demos/fashion-store/nodejs/frontend/src/components/QuantityStepper/QuantityStepper.tsx?raw";
import orderSummarySrc from "../../demos/fashion-store/nodejs/frontend/src/components/OrderSummary/OrderSummary.tsx?raw";
import headerSrc from "../../demos/fashion-store/nodejs/frontend/src/components/Header/Header.tsx?raw";
import layoutSrc from "../../demos/fashion-store/nodejs/frontend/src/components/Layout/Layout.tsx?raw";
import homePageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/HomePage/HomePage.tsx?raw";
import shopPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/ShopPage/ShopPage.tsx?raw";
import shopPageCssSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/ShopPage/ShopPage.module.css?raw";
import productPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/ProductPage/ProductPage.tsx?raw";
import bagPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/BagPage/BagPage.tsx?raw";
import checkoutPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/CheckoutPage/CheckoutPage.tsx?raw";
import orderPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/OrderPage/OrderPage.tsx?raw";
import notFoundPageSrc from "../../demos/fashion-store/nodejs/frontend/src/pages/NotFoundPage/NotFoundPage.tsx?raw";
import routerSrc from "../../demos/fashion-store/nodejs/frontend/src/router.tsx?raw";
import appTsxSrc from "../../demos/fashion-store/nodejs/frontend/src/App.tsx?raw";
import indexCssSrc from "../../demos/fashion-store/nodejs/frontend/src/index.css?raw";

const BACKEND_ENV = `PORT=8000
MONGODB_URI=mongodb://localhost:27017/fashion_store
CORS_ORIGIN=http://localhost:5173`;

const FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

const CURL_TESTS = `# The catalog (categories, sizes, delivery rules)
curl http://localhost:8000/api/catalog

# Women's kurtas, cheapest first (200)
curl "http://localhost:8000/api/products?category=women&subCategory=kurtas&sort=price-asc"

# Men's items in size M, under ₹1,000, page 1 (200)
curl "http://localhost:8000/api/products?category=men&size=M&maxPrice=999"

# Search by name or brand (200)
curl "http://localhost:8000/api/products?search=denim"

# Wrong values (400)
curl "http://localhost:8000/api/products?category=men&subCategory=dresses"
curl "http://localhost:8000/api/products?sort=cheapest"

# One product (200) and a missing one (404)
curl http://localhost:8000/api/products/classic-crew-neck-tee-navy
curl http://localhost:8000/api/products/does-not-exist

# Place an order (201). Copy a real "id" from the product above.
curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" \\
  -d '{"customer":{"name":"Asha","phone":"9876543210","address":"12 MG Road","city":"Pune","pincode":"411001"},"items":[{"productId":"PASTE_ID","variant":"M","quantity":1}]}'

# More than the stock (409) and a bad pincode (400): change quantity to 10, or pincode to "4110"`;

export const nodejsFashionStoreLesson: Lesson = {
  title: "Fashion Store: React + Express + MongoDB",
  subtitle: "A real clothing shop for Men, Women and Kids: filters, sizes, a bag, checkout and orders.",

  // 1. What is it?
  whatIs: {
    summary:
      "Online fashion stores look simple: pick a category, filter, choose a size, add to bag, pay. Behind them are " +
      "real engineering problems. How do filters, sorting and pages work together? How do you track stock for every size? " +
      "What stops two people from buying the last jacket? Why must the server, not the browser, decide the price? " +
      "In this lesson you build Threadline, a clothing store with three categories (Men, Women, Kids) and their " +
      "sub-categories (T-shirts, Shirts, Jeans, Dresses, Kurtas…), from the MongoDB models to the checkout page.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg",
      alt: "MongoDB logo",
      caption: "Products with sizes and stock, and orders, stored in MongoDB",
    },
    overview: {
      src: overviewDiagram,
      alt: "Fashion Store: Shopper, then React, then Express API, then MongoDB. Below: the steps for filter, add to bag, order, sold out.",
    },
    terms: [
      { term: "Catalog", meaning: "How the store is organised: categories (Men), sub-categories (Shirts), sizes and delivery rules." },
      { term: "SKU / size stock", meaning: "Each size of a product has its own stock: M can be sold out while L is still available." },
      { term: "MRP vs price", meaning: "MRP is the maximum retail price (shown crossed out); price is what the customer pays. The difference is the discount." },
      { term: "Query string", meaning: "The part after ? in a URL: ?category=men&size=M&sort=price-asc&page=2. Filters live here." },
      { term: "Pagination", meaning: "Showing results in pages of 12: skip the first (page − 1) × 12, take 12, and count the total." },
      { term: "Embedded document", meaning: "Data stored inside another document, like the sizes array inside a product." },
      { term: "Atomic update", meaning: "One database operation that checks and changes in a single step, so two buyers can't both take the last piece." },
      { term: "409 Conflict", meaning: "The request is valid, but the current state forbids it: here, not enough stock left." },
      { term: "React Context", meaning: "Shares data (the bag, the catalog) with every component without passing props down." },
    ],
    problemStatement:
      "Build an online clothing store with three categories: Men, Women and Kids. Shoppers browse each category, " +
      "filter by type, size and price, search, sort and page through results. They pick a size, add items to a bag that " +
      "survives a refresh, and place a cash-on-delivery order with their address. The store must never sell more pieces " +
      "than it has, must never trust prices sent by the browser, and must keep every order's details even if the product changes later.",
    goals: [
      "Model products with embedded per-size stock, validation and a computed discount in Mongoose",
      "Turn a URL query string into a safe MongoDB filter with sorting and pagination",
      "Place orders with server-side prices and atomic per-size stock reservation (and undo on failure)",
      "Build a multi-page React shop with React Router, filters in the URL and Context for the bag",
      "Return clear status codes: 200, 201, 400, 404 and 409",
    ],
    statusCodes: [200, 201, 400, 404, 409, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The CRUD + MongoDB lesson",
      why: "Same Express layers, Mongoose models and error handler. This lesson adds real shop rules on top.",
    },
    {
      name: "React basics: components, props, state, useEffect",
      why: "The frontend has 7 pages and 15 components. Context and React Router are explained as we go.",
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
      "Placing an order is where the rules live: the server re-reads prices, reserves stock size by size, then saves.",
    nodes: [
      { id: "user", label: "Shopper", icon: "🧑" },
      { id: "ui", label: "React pages", icon: "⚛️" },
      { id: "cart", label: "Bag (Context + localStorage)", icon: "🛍️" },
      { id: "api", label: "Express routes", icon: "🚦" },
      { id: "service", label: "Services", icon: "⚙️" },
      { id: "db", label: "MongoDB", icon: "🍃" },
    ],
    flows: [
      {
        name: "Browse & filter",
        steps: [
          { from: "user", to: "ui", label: "Shopper opens Men and ticks Shirts, size M, sort by price." },
          { from: "ui", to: "api", label: "The URL becomes ?subCategory=shirts&size=M&sort=price-asc → GET /api/products?category=men&…" },
          { from: "api", to: "service", label: "parseProductQuery checks every value (unknown → 400) and builds the filter." },
          { from: "service", to: "db", label: "find(filter).sort().skip().limit(12) and countDocuments(filter), in parallel." },
          { from: "api", to: "ui", label: "200 { items, page, total, totalPages }." },
          { from: "ui", to: "user", label: "12 product cards and \"Page 1 of 2\"." },
        ],
      },
      {
        name: "Add to bag",
        steps: [
          { from: "user", to: "ui", label: "Shopper opens a product: GET /api/products/:slug." },
          { from: "ui", to: "user", label: "Sizes appear; sold-out sizes are crossed out; \"Only 2 left\" if stock is low." },
          { from: "user", to: "ui", label: "Picks size L and clicks Add to bag (no size → \"Please select a size.\")." },
          { from: "ui", to: "cart", label: "addItem() adds the line, or raises its quantity, up to min(stock, 10)." },
          { from: "cart", to: "ui", label: "Saved to localStorage; the header badge shows the new count." },
        ],
      },
      {
        name: "Place order",
        steps: [
          { from: "user", to: "ui", label: "Fills the address on Checkout and clicks Confirm order." },
          { from: "ui", to: "api", label: "POST /api/orders with the customer and only { productId, variant, quantity } per line (variant = the size)." },
          { from: "service", to: "db", label: "Loads the products: real prices come from here, never from the request." },
          { from: "service", to: "db", label: "For each line: updateOne where that size has stock ≥ quantity, $inc stock by −quantity." },
          { from: "service", to: "db", label: "All reserved → order.save() with copied names and prices and the totals." },
          { from: "api", to: "ui", label: "201 with the order → navigate to /orders/:id and empty the bag." },
        ],
      },
      {
        name: "Sold out (409)",
        steps: [
          { from: "user", to: "ui", label: "Two shoppers try to buy the last jacket in size M at the same time." },
          { from: "api", to: "service", label: "Both requests reach placeOrder." },
          { from: "service", to: "db", label: "The first updateOne matches (stock 1 ≥ 1) and sets it to 0." },
          { from: "service", to: "db", label: "The second updateOne matches nothing (0 ≥ 1 is false): nothing changes." },
          { from: "api", to: "ui", label: "409 \"Denim Trucker Jacket is sold out in size M.\"; any lines already reserved are put back." },
          { from: "ui", to: "user", label: "The message shows on Checkout; the bag is kept so they can change it." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Two apps talk over HTTP. The backend has the same layers as the CRUD lessons, plus a constants file that is the single " +
      "source of truth for the catalog. The frontend has pages, shared components and two Contexts: the catalog and the bag.",
    layers: [
      {
        name: "Frontend: pages (React Router)",
        description: "One page per URL, inside a shared Layout.",
        items: ["HomePage", "ShopPage", "ProductPage", "BagPage", "CheckoutPage", "OrderPage", "NotFoundPage"],
      },
      {
        name: "Frontend: state and API",
        description: "Shared data and the only code that knows the API URL.",
        items: ["CatalogProvider (GET /catalog once)", "CartProvider (bag + localStorage)", "useApi (GETs)", "orderApi (POST)"],
      },
      {
        name: "Express: routes + middleware",
        description: "Matches URLs, checks ids, parses JSON (max 20 kb).",
        items: ["catalog.routes.js", "order.routes.js", "validateId", "cors", "express.json"],
      },
      {
        name: "Controllers + query parsing",
        description: "Speak HTTP; parseProductQuery turns ?filters into a safe Mongo filter.",
        items: ["catalog.controller.js", "order.controller.js", "parseProductQuery.js"],
      },
      {
        name: "Services",
        description: "Business rules: paging, prices, stock reservation, totals.",
        items: ["product.service.js", "order.service.js"],
      },
      {
        name: "Database: MongoDB",
        description: "Two collections. Sizes and stock live inside each product.",
        items: ["products (variants: [{ label: size, stock }])", "orders (copied items + totals)"],
      },
    ],
    scenarios: [
      {
        title: "Filter, sort and page",
        given: "The 36 sample products are seeded.",
        steps: ["Open Men → tick Jeans → sort Price: low to high", "Press the browser's Back button"],
        result: "3 jeans, cheapest first. Back returns to all Men's items, because the filters are in the URL.",
      },
      {
        title: "Size filter hides sold-out items",
        given: "Graphic Print Oversized Tee has 0 pieces in XS.",
        steps: ["Open Men, pick size XS"],
        result: "That tee is not in the list: the size filter only matches sizes with stock > 0.",
      },
      {
        title: "Add without a size",
        given: "A product page is open.",
        steps: ["Click Add to bag without picking a size"],
        result: "\"Please select a size.\" Nothing is added.",
      },
      {
        title: "Free delivery",
        given: "The bag holds one ₹499 tee.",
        steps: ["Open the bag"],
        result: "Delivery fee ₹99 and \"Add ₹500 more for FREE delivery.\" Add an item worth ₹500 or more: delivery becomes FREE.",
      },
      {
        title: "Not enough stock",
        given: "Quilted Puffer Jacket has 2 left in size S.",
        steps: ["POST /api/orders with quantity 3 in size S"],
        result: "409 \"Only 2 left of Quilted Puffer Jacket in size S.\"; no stock changes and no order is saved.",
      },
      {
        title: "Fake price from the browser",
        given: "Someone edits the request to send price: 1.",
        steps: ["POST /api/orders with an extra \"price\": 1 on an item"],
        result: "The order is saved with the real price from the database; the extra field is ignored.",
      },
      {
        title: "Bad address",
        given: "Any bag.",
        steps: ["Confirm the order with pincode \"4110\""],
        result: "400 \"Pincode must be 6 digits.\" and no stock is reserved (the order is validated first).",
      },
    ],
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram goes left → right: React pages and Contexts, the HTTP layer, controllers and services, then the models and collections. " +
      "The sequence diagrams show the two most important requests: a filtered product list, and placing an order with stock reservation.",
    classDiagram: {
      classes: [
        {
          id: "shop",
          name: "ShopPage",
          stereotype: "page",
          attributes: ["- searchParams (filters, sort, page)", "- category: Category"],
          methods: ["- update(key, value): void", "useApi<ProductPage>(`/products?…`)"],
          col: 0,
          row: 0,
        },
        {
          id: "checkout",
          name: "CheckoutPage",
          stereotype: "page",
          attributes: ["- customer: Customer", "- error: string", "- submitting: boolean"],
          methods: ["- validate(customer): string", "- handleSubmit(event): Promise<void>"],
          col: 0,
          row: 1,
        },
        {
          id: "cart",
          name: "CartProvider",
          stereotype: "context",
          attributes: ["- items: CartItem[]", "+ count: number", "+ totals: CartTotals"],
          methods: ["+ addItem(item, quantity)", "+ setQuantity(productId, size, n)", "+ removeItem(productId, size)", "+ clear()"],
          col: 0,
          row: 2,
        },
        {
          id: "useApi",
          name: "useApi<T>",
          stereotype: "hook",
          attributes: ["- result: { path, data?, error? }"],
          methods: ["+ useApi(path): { data, loading, error }"],
          col: 1,
          row: 0,
        },
        {
          id: "orderApi",
          name: "orderApi",
          stereotype: "frontend service",
          attributes: ["- API_URL (VITE_API_URL)"],
          methods: ["+ place(input: PlaceOrderInput): Promise<Order>"],
          col: 1,
          row: 1,
        },
        {
          id: "catalogCtl",
          name: "catalogController",
          stereotype: "controller",
          attributes: [],
          methods: ["+ getCatalog(req, res)", "+ listProducts(req, res)", "+ getProduct(req, res)"],
          col: 2,
          row: 0,
        },
        {
          id: "orderCtl",
          name: "orderController",
          stereotype: "controller",
          attributes: [],
          methods: ["+ create(req, res) → 201", "+ getOne(req, res)"],
          col: 2,
          row: 1,
        },
        {
          id: "parse",
          name: "parseProductQuery",
          stereotype: "util",
          attributes: [],
          methods: ["+ parseProductQuery(query): { filter, sort, page, limit }", "- escapeRegex(text)"],
          col: 2,
          row: 2,
        },
        {
          id: "productSvc",
          name: "productService",
          stereotype: "service",
          attributes: [],
          methods: ["+ findPage({ filter, sort, page, limit })", "+ findBySlug(slug): Product"],
          col: 3,
          row: 0,
        },
        {
          id: "orderSvc",
          name: "orderService",
          stereotype: "service",
          attributes: [],
          methods: [
            "- readItems(items): Line[]",
            "- reserve(line): Promise<boolean>",
            "- release(line): Promise<void>",
            "+ calculateTotals(items)",
            "+ placeOrder({ customer, items }): Order",
            "+ findById(id): Order",
          ],
          col: 3,
          row: 1,
        },
        {
          id: "product",
          name: "Product",
          stereotype: "Mongoose model",
          attributes: [
            "name, slug (unique), brand",
            "category, subCategory",
            "price, mrp, discountPercent",
            "colour { name, hex }",
            "variantType: \"Size\", variants: [{ label, stock }]",
            "rating, ratingCount",
          ],
          methods: ["pre(\"validate\"): price ≤ mrp, discount"],
          col: 4,
          row: 0,
        },
        {
          id: "order",
          name: "Order",
          stereotype: "Mongoose model",
          attributes: [
            "customer { name, phone, address, city, pincode }",
            "items: [copied product, size, qty, price, mrp]",
            "mrpTotal, discount, deliveryFee, total",
            "paymentMethod: cod, status",
          ],
          methods: [],
          col: 4,
          row: 1,
        },
      ],
      relations: [
        { from: "shop", to: "useApi", kind: "uses", label: "GET" },
        { from: "checkout", to: "cart", kind: "uses", label: "useCart()" },
        { from: "checkout", to: "orderApi", kind: "uses", label: "place()" },
        { from: "useApi", to: "catalogCtl", kind: "uses", label: "HTTP /api/products" },
        { from: "orderApi", to: "orderCtl", kind: "uses", label: "HTTP POST /api/orders" },
        { from: "catalogCtl", to: "parse", kind: "uses", label: "req.query" },
        { from: "catalogCtl", to: "productSvc", kind: "uses", label: "calls" },
        { from: "orderCtl", to: "orderSvc", kind: "uses", label: "calls" },
        { from: "productSvc", to: "product", kind: "uses", label: "find / count" },
        { from: "orderSvc", to: "product", kind: "uses", label: "reserve ($inc)" },
        { from: "orderSvc", to: "order", kind: "uses", label: "validate + save" },
        { from: "order", to: "product", kind: "has", label: "items[].product (ref)" },
      ],
    },
    sequences: [
      {
        name: "Filtered product list (200)",
        participants: [
          { id: "shop", label: "ShopPage" },
          { id: "useApi", label: "useApi" },
          { id: "ctl", label: "catalogController" },
          { id: "parse", label: "parseProductQuery" },
          { id: "svc", label: "productService" },
          { id: "db", label: "MongoDB" },
        ],
        messages: [
          { from: "shop", to: "useApi", label: "useApi(\"/products?category=men&size=M&sort=price-asc&page=1\")" },
          { from: "useApi", to: "ctl", label: "GET /api/products?…" },
          { from: "ctl", to: "parse", label: "parseProductQuery(req.query)" },
          { from: "parse", to: "ctl", label: "{ filter, sort, page: 1, limit: 12 }", reply: true },
          { from: "ctl", to: "svc", label: "findPage(query)" },
          { from: "svc", to: "db", label: "find(filter).sort().skip(0).limit(12) ‖ countDocuments(filter)" },
          { from: "db", to: "svc", label: "products, total", reply: true },
          { from: "svc", to: "ctl", label: "{ items, page, limit, total, totalPages }", reply: true },
          { from: "ctl", to: "useApi", label: "200 JSON", reply: true },
          { from: "useApi", to: "shop", label: "data (only if the path is still current)", reply: true },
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
          { from: "product", to: "svc", label: "products with real prices", reply: true },
          { from: "svc", to: "order", label: "new Order(...).validate()" },
          { from: "svc", to: "product", label: "reserve(line): updateOne($elemMatch stock ≥ qty, $inc −qty)" },
          { from: "product", to: "svc", label: "modifiedCount 1 (or 0 → release() all, throw 409)", reply: true },
          { from: "svc", to: "order", label: "order.save()" },
          { from: "svc", to: "ctl", label: "Order", reply: true },
          { from: "ctl", to: "checkout", label: "201 Order → navigate(/orders/:id), clear bag", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Never trust the client", how: "The browser sends only ids, variants (sizes) and quantities. Prices, totals and stock always come from the database." },
      { principle: "Atomic check-and-update", how: "One updateOne both checks stock ≥ quantity and decrements it, so two buyers can never take the same last piece." },
      { principle: "Compensating action", how: "If a later line fails, release() puts back what was already reserved. (A MongoDB transaction is the next step, but needs a replica set.)" },
      { principle: "Snapshot data in orders", how: "Each order item copies name, brand and price, so changing a product never rewrites history." },
      { principle: "Single source of truth", how: "constants/catalog.js defines categories, sizes, sorts and delivery rules; the API serves them and the UI reads them." },
      { principle: "State in the URL", how: "Shop filters, sort and page are search params: shareable links, working Back button, refresh-safe." },
      { principle: "Validate before side effects", how: "order.validate() runs before any stock is reserved, so a wrong pincode can't touch inventory." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
      { name: "MongoDB", version: "7+ (local, Docker or Atlas)", why: "Stores products and orders", link: "https://www.mongodb.com/try/download/community" },
      { name: "MongoDB Compass (optional)", version: "latest", why: "See the products and orders collections, and watch stock change", link: "https://www.mongodb.com/products/tools/compass" },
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
        uses <code>mongodb://localhost:27017/fashion_store</code>. With a free MongoDB Atlas cluster, paste its{" "}
        <code>mongodb+srv://…</code> string into <code>MONGODB_URI</code> instead.
      </>
    ),
    commands: [
      { label: "Create the project folder", command: "mkdir fashion-store\ncd fashion-store" },
      { label: "Create the backend and install its 3 dependencies", command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express cors mongoose" },
      {
        label: "Create the frontend (from the fashion-store folder) and add React Router",
        command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install\nnpm install react-router-dom",
      },
    ],
    note: "No collections to create: MongoDB creates products and orders on the first insert. npm run seed fills the store with 36 sample products.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "The backend keeps the CRUD lesson's layers and adds constants, data and a seed script. " +
        "The frontend grows from one component into pages, shared components and two Contexts.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `fashion-store/
├── backend/
│   ├── .env, package.json
│   └── src/
│       ├── config/          env.js, db.js
│       ├── constants/       catalog.js        ← categories, sizes, sorts, delivery
│       ├── models/          product.model.js, order.model.js
│       ├── data/            products.js       ← 36 sample products
│       ├── scripts/         seed.js
│       ├── utils/           HttpError.js, parseProductQuery.js
│       ├── services/        product.service.js, order.service.js
│       ├── controllers/     catalog.controller.js, order.controller.js
│       ├── middlewares/     validateId.js, errorHandler.js
│       ├── routes/          catalog.routes.js, order.routes.js
│       ├── app.js, server.js
└── frontend/
    ├── .env
    └── src/
        ├── types/           catalog.ts, cart.ts, order.ts
        ├── services/        apiClient.ts, orderApi.ts
        ├── hooks/           useApi.ts
        ├── catalog/         CatalogContext, CatalogProvider, useCatalog
        ├── cart/            CartContext, CartProvider, useCart, cartStorage, cartTotals
        ├── utils/           formatPrice.ts, priceRanges.ts
        ├── components/      Layout, Header, ProductCard, FiltersPanel, VariantSelector, OrderSummary, …
        ├── pages/           Home, Shop, Product, Bag, Checkout, Order, NotFound
        └── router.tsx, App.tsx, main.tsx, index.css`,
        },
      ],
    },
    {
      title: "Backend: scripts and settings",
      description:
        "Three scripts: dev (restarts on save), start, and seed. The .env holds the connection string; the database name at the end (fashion_store) is created automatically.",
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
        "One file decides the store's shape: three categories, their sub-categories and sizes (kids use ages), the allowed sorts, " +
        "and the delivery rules. Models, the query parser and GET /api/catalog all read from here, so nothing is written twice.",
      files: [{ file: "backend/src/constants/catalog.js", language: "js", code: catalogConstSrc }],
      tip: "Every sort ends with _id. Without a tie-breaker, products with the same price can swap places between pages.",
    },
    {
      title: "Backend: the Product model",
      description:
        "Sizes are an embedded variants array: each variant ({ label: \"M\", stock }) has its own stock. We call them variants, not sizes, so the same order code works for any store; variantType: \"Size\" tells the UI what to call them. A custom validator makes sure the sub-category belongs to the category " +
        "(no \"men's dresses\"). A pre(\"validate\") hook checks price ≤ MRP and stores discountPercent, so we can sort by it.",
      files: [{ file: "backend/src/models/product.model.js", language: "js", code: productModelSrc }],
    },
    {
      title: "Backend: the Order model",
      description:
        "An order copies each item's name, brand and price at checkout. If a product's price changes tomorrow, yesterday's order still " +
        "shows what the customer paid. The customer's phone and pincode are checked with Indian formats.",
      files: [{ file: "backend/src/models/order.model.js", language: "js", code: orderModelSrc }],
    },
    {
      title: "Backend: sample data and the seed script",
      description:
        "36 products, 3 per sub-category, with made-up brands. Some sizes have only 1–2 pieces or 0, so you can see \"Only 2 left\" and " +
        "sold-out sizes. The seed uses Product.create (not insertMany) so the discount hook runs for every product.",
      files: [
        { file: "backend/src/data/products.js", language: "js", code: productsDataSrc },
        { file: "backend/src/scripts/seed.js", language: "js", code: seedSrc },
      ],
      command: "npm run seed",
      tip: "You should see \"✅ Seeded 36 products\". Run it again any time to reset the stock.",
    },
    {
      title: "Backend: from query string to MongoDB filter",
      description:
        "parseProductQuery is the gatekeeper for the shop page. It accepts only known categories, sub-categories, sizes and sorts (anything else is a 400), " +
        "turns a price range into $gte/$lte, only matches sizes that are in stock, and escapes search text so it is never run as a regex.",
      files: [
        { file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc },
        { file: "backend/src/utils/parseProductQuery.js", language: "js", code: parseQuerySrc },
      ],
    },
    {
      title: "Backend: the product service (pagination)",
      description:
        "One page = skip (page − 1) × limit, then take limit. countDocuments with the same filter gives the total for \"Page 2 of 3\". " +
        "Promise.all runs both queries at the same time.",
      files: [{ file: "backend/src/services/product.service.js", language: "js", code: productServiceSrc }],
    },
    {
      title: "Backend: the order service (the heart of the shop)",
      description:
        "Read it top to bottom: check the bag's shape → load real products → build and validate the order → reserve stock line by line → save. " +
        "reserve() is ONE updateOne that only matches when that size still has enough stock, and decrements it in the same step. " +
        "If any line fails, release() puts back what was taken, and the shopper gets a 409 with a clear message.",
      files: [{ file: "backend/src/services/order.service.js", language: "js", code: orderServiceSrc }],
      tip: "Why not read the stock, check it in JavaScript, then save? Between your read and your save, another order can take the last piece. The atomic update closes that gap.",
    },
    {
      title: "Backend: controllers, middleware and routes",
      description:
        "Controllers stay tiny: read the request, call a service, pick the status code. The error handler is the same as in the CRUD + MongoDB lesson: " +
        "Mongoose validation errors become 400 with the first message.",
      files: [
        { file: "backend/src/controllers/catalog.controller.js", language: "js", code: catalogControllerSrc },
        { file: "backend/src/controllers/order.controller.js", language: "js", code: orderControllerSrc },
        { file: "backend/src/middlewares/validateId.js", language: "js", code: validateIdSrc },
        { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
        { file: "backend/src/routes/catalog.routes.js", language: "js", code: catalogRoutesSrc },
        { file: "backend/src/routes/order.routes.js", language: "js", code: orderRoutesSrc },
      ],
    },
    {
      title: "Backend: build and start the app",
      description: "Same order as before: CORS and JSON first (with a 20 kb limit: a bag is small), then routes, then 404 and errors.",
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
        "The types mirror the API's JSON exactly. A CartItem keeps a copy of what the bag needs to show (name, price, size), " +
        "plus maxQuantity so the stepper can't go above the stock.",
      files: [
        { file: "frontend/.env", language: "ini", code: FRONTEND_ENV },
        { file: "frontend/src/types/catalog.ts", language: "ts", code: catalogTypesSrc },
        { file: "frontend/src/types/cart.ts", language: "ts", code: cartTypesSrc },
        { file: "frontend/src/types/order.ts", language: "ts", code: orderTypesSrc },
      ],
    },
    {
      title: "Frontend: talking to the API",
      description:
        "apiClient's request() is the same helper as in the CRUD lessons. useApi(path) handles every GET with loading and error. " +
        "It remembers which path each answer belongs to: if you click filters quickly, a slow old answer can never replace the new one.",
      files: [
        { file: "frontend/src/services/apiClient.ts", language: "ts", code: apiClientSrc },
        { file: "frontend/src/services/orderApi.ts", language: "ts", code: orderApiSrc },
        { file: "frontend/src/hooks/useApi.ts", language: "ts", code: useApiSrc },
      ],
    },
    {
      title: "Frontend: the catalog Context",
      description:
        "CatalogProvider loads GET /api/catalog once, shows \"Opening the store…\" until it arrives, then shares it with every component. " +
        "The header, filters and bag all read categories, sizes and delivery rules from it.",
      files: [
        { file: "frontend/src/catalog/CatalogContext.ts", language: "ts", code: catalogContextSrc },
        { file: "frontend/src/catalog/CatalogProvider.tsx", language: "tsx", code: catalogProviderSrc },
        { file: "frontend/src/catalog/useCatalog.ts", language: "ts", code: useCatalogSrc },
      ],
    },
    {
      title: "Frontend: the bag Context",
      description:
        "CartProvider keeps the bag in state and saves it to localStorage after every change. Adding the same product in the same size raises the " +
        "quantity instead of adding a line; quantities are clamped between 1 and maxQuantity. cartTotals uses the same rules as the server, for display only.",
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
      title: "Frontend: small shared components",
      description:
        "Button, TextField and Alert come from the auth lesson. ProductImage draws a placeholder (the product's colour and an icon) so the project " +
        "needs no image hosting; a real store would store image URLs from a CDN. PriceTag shows price, crossed-out MRP and the discount.",
      files: [
        { file: "frontend/src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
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
        "ProductCard links the whole card to the product page. FiltersPanel only reports changes; it doesn't store anything. " +
        "Pagination hides itself when everything fits on one page.",
      files: [
        { file: "frontend/src/components/ProductCard/ProductCard.tsx", language: "tsx", code: productCardSrc },
        { file: "frontend/src/components/ProductCard/ProductCard.module.css", language: "css", code: productCardCssSrc },
        { file: "frontend/src/components/ProductGrid/ProductGrid.tsx", language: "tsx", code: productGridSrc },
        { file: "frontend/src/utils/priceRanges.ts", language: "ts", code: priceRangesSrc },
        { file: "frontend/src/components/FiltersPanel/FiltersPanel.tsx", language: "tsx", code: filtersPanelSrc },
        { file: "frontend/src/components/Pagination/Pagination.tsx", language: "tsx", code: paginationSrc },
      ],
    },
    {
      title: "Frontend: sizes, quantity and the price summary",
      description:
        "VariantSelector shows the sizes and disables sold-out ones. It is written for any kind of variant (size, colour…), not just sizes. QuantityStepper never goes below 1 or above the stock. OrderSummary is shared by the bag, checkout and order pages.",
      files: [
        { file: "frontend/src/components/VariantSelector/VariantSelector.tsx", language: "tsx", code: variantSelectorSrc },
        { file: "frontend/src/components/VariantSelector/VariantSelector.module.css", language: "css", code: variantSelectorCssSrc },
        { file: "frontend/src/components/QuantityStepper/QuantityStepper.tsx", language: "tsx", code: quantityStepperSrc },
        { file: "frontend/src/components/OrderSummary/OrderSummary.tsx", language: "tsx", code: orderSummarySrc },
      ],
    },
    {
      title: "Frontend: header, layout and routes",
      description:
        "Header shows Men / Women / Kids from the catalog (NavLink highlights the current one), a search box and the bag count. " +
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
      description: "Category cards with quick links to each sub-category, and the four biggest discounts (sort=discount&limit=4).",
      files: [{ file: "frontend/src/pages/HomePage/HomePage.tsx", language: "tsx", code: homePageSrc }],
    },
    {
      title: "Frontend: the shop page (filters in the URL)",
      description:
        "useSearchParams reads and writes the filters in the URL. The page builds the API path from them, and useApi reloads whenever it changes. " +
        "Changing a filter or the sort removes ?page, so you always start at page 1.",
      files: [
        { file: "frontend/src/pages/ShopPage/ShopPage.tsx", language: "tsx", code: shopPageSrc },
        { file: "frontend/src/pages/ShopPage/ShopPage.module.css", language: "css", code: shopPageCssSrc },
        { file: "frontend/src/pages/NotFoundPage/NotFoundPage.tsx", language: "tsx", code: notFoundPageSrc },
      ],
      tip: "Try it: filter, go to page 2, copy the URL into a new tab. You land on exactly the same results.",
    },
    {
      title: "Frontend: the product page",
      description:
        "key={slug} gives each product a fresh component, so a size picked on one product never carries over to the next. " +
        "Add to bag checks the size and how many are already in the bag before calling addItem.",
      files: [{ file: "frontend/src/pages/ProductPage/ProductPage.tsx", language: "tsx", code: productPageSrc }],
    },
    {
      title: "Frontend: bag, checkout and order confirmation",
      description:
        "Checkout validates with the same messages as the server, sends only ids, variants and quantities, and empties the bag only after a 201. " +
        "On a 409 the server's message is shown and the bag is kept. The order page loads the order from the API, so a refresh still works.",
      files: [
        { file: "frontend/src/pages/BagPage/BagPage.tsx", language: "tsx", code: bagPageSrc },
        { file: "frontend/src/pages/CheckoutPage/CheckoutPage.tsx", language: "tsx", code: checkoutPageSrc },
        { file: "frontend/src/pages/OrderPage/OrderPage.tsx", language: "tsx", code: orderPageSrc },
      ],
    },
    {
      title: "Run both apps and test every scenario",
      description:
        "Keep the backend running (npm run dev in backend/), start the frontend, and open http://localhost:5173. " +
        "Go through the HLD scenarios: filter + Back, a sold-out size, add without a size, free delivery, and an order. " +
        "Then open the products collection in Compass and watch the stock go down.",
      command: "cd frontend\nnpm run dev",
      tip: "To see a 409 in the UI: put the last 2 pieces of a size in your bag, buy 1 of them from a second browser tab, then confirm the first order.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full store (backend + frontend) in your own folder. It asks for your MongoDB " +
      "connection string, writes every file following this lesson's design, and tells you the two commands to start it.",
    screenshots: [],
    skill: {
      name: "fashion-store-nodejs",
      description:
        "Asks for your MongoDB URI (no installs), then builds the Express + Mongoose API with catalog, filters, pagination and stock-safe orders, and the React shop with filters in the URL, bag, checkout and order pages.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a wishlist: a heart on each card, saved in localStorage like the bag.",
      "Add product photos: an images array of URLs on Product, shown in ProductImage when present.",
      "Use a MongoDB transaction for placeOrder (needs a replica set or Atlas) instead of the manual release().",
      "Add login (see the Authentication & RBAC lesson) and a \"My orders\" page.",
      "Next project: the Marketplace lesson, an Amazon-style store for electronics, gadgets, clothing and home, with priced variants and reviews.",
    ],
  },
};

export default nodejsFashionStoreLesson;

import { CATEGORIES, DELIVERY_FEE, FREE_DELIVERY_FROM, MAX_QUANTITY_PER_ITEM, STORE } from "../constants/catalog.js";
import * as productService from "../services/product.service.js";
import { parseProductQuery } from "../utils/parseProductQuery.js";

// Controllers only handle HTTP: read the request, call the service, send the response.
// Express 5 passes errors from async functions to the error handler automatically.

/** GET /api/catalog: the store, its categories and sub-categories, and the delivery rules. */
export function getCatalog(req, res) {
  res.json({
    store: STORE,
    categories: CATEGORIES,
    delivery: { freeFrom: FREE_DELIVERY_FROM, fee: DELIVERY_FEE },
    maxQuantityPerItem: MAX_QUANTITY_PER_ITEM,
  });
}

/** GET /api/products?category=men&subCategory=shirts&size=M&minPrice=500&maxPrice=1500&search=&sort=&page= */
export async function listProducts(req, res) {
  res.json(await productService.findPage(parseProductQuery(req.query)));
}

/** GET /api/products/:slug */
export async function getProduct(req, res) {
  res.json(await productService.findBySlug(req.params.slug));
}

import * as brandService from "../services/brand.service.js";
import * as reviewService from "../services/review.service.js";
import { HttpError } from "../utils/HttpError.js";

/** GET /api/brands?category=electronics */
export async function listBrands(req, res) {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  res.json(await brandService.findBrands(category));
}

/** GET /api/products/:slug/reviews?page=1 */
export async function listReviews(req, res) {
  const page = Number(req.query.page ?? 1);
  if (!Number.isInteger(page) || page < 1) throw new HttpError(400, "page must be a whole number of 1 or more.");
  res.json(await reviewService.listForProduct(req.params.slug, page));
}

/** POST /api/products/:slug/reviews  { name, rating, title, comment } */
export async function createReview(req, res) {
  const { name, rating, title, comment } = req.body ?? {}; // only the fields a client may set
  res.status(201).json(await reviewService.addReview(req.params.slug, { name, rating, title, comment }));
}

import { Product } from "../models/product.model.js";
import { HttpError } from "../utils/HttpError.js";

/** One page of products plus the numbers the UI needs to draw the pager. */
export async function findPage({ filter, sort, page, limit }) {
  // Two queries in parallel: the products for this page, and how many match in total.
  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/** One product by its URL slug, e.g. "classic-crew-neck-tee-navy". */
export async function findBySlug(slug) {
  const product = await Product.findOne({ slug: slug.toLowerCase() });
  if (!product) throw new HttpError(404, `Product "${slug}" not found.`);
  return product;
}

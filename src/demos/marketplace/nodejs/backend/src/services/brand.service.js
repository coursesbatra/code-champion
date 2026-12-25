import { Product } from "../models/product.model.js";

/** The brands for the brand filter: all of them, or only those in one category. Sorted A → Z. */
export async function findBrands(category) {
  const brands = await Product.distinct("brand", category ? { category } : {});
  return brands.sort((a, b) => a.localeCompare(b));
}

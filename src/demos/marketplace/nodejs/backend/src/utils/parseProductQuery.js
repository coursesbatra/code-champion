import { ALL_SUB_CATEGORY_IDS, findCategory, SORT_OPTIONS } from "../constants/catalog.js";
import { HttpError } from "./HttpError.js";

const MAX_LIMIT = 48;

/** ?a=1&a=2 arrives as an array: we only accept one value per key. */
function readString(value) {
  return typeof value === "string" ? value.trim() : undefined;
}

function readPositiveInt(value, name, fallback) {
  const text = readString(value);
  if (text === undefined || text === "") return fallback;
  const number = Number(text);
  if (!Number.isInteger(number) || number < 0) {
    throw new HttpError(400, `"${name}" must be a whole number of 0 or more.`);
  }
  return number;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The shop's filters: category, sub-category, price, search, sort and page,
 * plus brand (several, comma-separated), minimum rating and fast delivery. No size filter: sizes only
 * make sense for clothing.
 */
export function parseProductQuery(query) {
  const filter = {};

  const category = readString(query.category);
  if (category) {
    if (!findCategory(category)) throw new HttpError(400, `Unknown category "${category}".`);
    filter.category = category;
  }

  const subCategory = readString(query.subCategory);
  if (subCategory) {
    const allowed = category ? findCategory(category).subCategories.map((sub) => sub.id) : ALL_SUB_CATEGORY_IDS;
    if (!allowed.includes(subCategory)) throw new HttpError(400, `Unknown sub-category "${subCategory}".`);
    filter.subCategory = subCategory;
  }

  // ?brand=Zentra,Novix → { brand: { $in: ["Zentra", "Novix"] } }
  const brand = readString(query.brand);
  if (brand) {
    const brands = brand.split(",").map((name) => name.trim()).filter(Boolean);
    if (brands.length > 10 || brands.some((name) => name.length > 40)) {
      throw new HttpError(400, "Pick at most 10 brands of up to 40 characters each.");
    }
    if (brands.length > 0) filter.brand = { $in: brands };
  }

  const minRating = readPositiveInt(query.minRating, "minRating");
  if (minRating !== undefined) {
    if (minRating < 1 || minRating > 4) throw new HttpError(400, "minRating must be between 1 and 4.");
    filter.rating = { $gte: minRating };
  }

  if (readString(query.fastDelivery) === "true") filter.fastDelivery = true;

  const minPrice = readPositiveInt(query.minPrice, "minPrice");
  const maxPrice = readPositiveInt(query.maxPrice, "maxPrice");
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const search = readString(query.search);
  if (search) {
    if (search.length > 50) throw new HttpError(400, "Search must be 50 characters or less.");
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { brand: pattern }];
  }

  const sortKey = readString(query.sort) || "popular";
  const sort = SORT_OPTIONS[sortKey];
  if (!sort) throw new HttpError(400, `Unknown sort "${sortKey}".`);

  const page = Math.max(1, readPositiveInt(query.page, "page", 1));
  const limit = Math.min(MAX_LIMIT, Math.max(1, readPositiveInt(query.limit, "limit", 12)));

  return { filter, sort, page, limit };
}

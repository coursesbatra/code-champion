import { ALL_SIZES, ALL_SUB_CATEGORY_IDS, findCategory, SORT_OPTIONS } from "../constants/catalog.js";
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

/** "t-shirt (blue)" → "t-shirt \(blue\)": user text is matched literally, never run as a regex. */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Turns the URL query (?category=men&size=M&sort=price-asc&page=2) into a MongoDB filter,
 * sort and paging. Anything unknown is a 400, so typos never silently return everything.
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
    const allowed = category
      ? findCategory(category).subCategories.map((sub) => sub.id)
      : ALL_SUB_CATEGORY_IDS;
    if (!allowed.includes(subCategory)) throw new HttpError(400, `Unknown sub-category "${subCategory}".`);
    filter.subCategory = subCategory;
  }

  const size = readString(query.size);
  if (size) {
    if (!ALL_SIZES.includes(size)) throw new HttpError(400, `Unknown size "${size}".`);
    filter.variants = { $elemMatch: { label: size, stock: { $gt: 0 } } }; // only products with that size in stock
  }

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

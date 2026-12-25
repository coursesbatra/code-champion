/**
 * The store's fixed catalog structure: one place for categories, sub-categories, sizes and sort options.
 * The models, the query parser and GET /api/catalog all read from here.
 */

/** Shown in the header, footer and home page: the frontend never hard-codes the store's name. */
export const STORE = {
  name: "Threadline",
  headline: "Fresh styles for everyone",
  tagline: "Shop men, women and kids.",
};

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const KIDS_SIZES = ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"];

export const CATEGORIES = [
  {
    id: "men",
    name: "Men",
    icon: "🧔",
    sizes: ADULT_SIZES,
    subCategories: [
      { id: "t-shirts", name: "T-shirts", icon: "👕" },
      { id: "shirts", name: "Shirts", icon: "👔" },
      { id: "jeans", name: "Jeans", icon: "👖" },
      { id: "jackets", name: "Jackets", icon: "🧥" },
    ],
  },
  {
    id: "women",
    name: "Women",
    icon: "👩",
    sizes: ADULT_SIZES,
    subCategories: [
      { id: "tops", name: "Tops", icon: "👚" },
      { id: "dresses", name: "Dresses", icon: "👗" },
      { id: "kurtas", name: "Kurtas", icon: "🥻" },
      { id: "jeans", name: "Jeans", icon: "👖" },
    ],
  },
  {
    id: "kids",
    name: "Kids",
    icon: "🧒",
    sizes: KIDS_SIZES,
    subCategories: [
      { id: "t-shirts", name: "T-shirts", icon: "👕" },
      { id: "shirts", name: "Shirts", icon: "👔" },
      { id: "dresses", name: "Dresses", icon: "👗" },
      { id: "shorts", name: "Shorts", icon: "🩳" },
    ],
  },
];

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id);
export const ALL_SIZES = [...ADULT_SIZES, ...KIDS_SIZES];
export const ALL_SUB_CATEGORY_IDS = [...new Set(CATEGORIES.flatMap((c) => c.subCategories.map((s) => s.id)))];

export function findCategory(id) {
  return CATEGORIES.find((category) => category.id === id);
}

/** ?sort=... → MongoDB sort. _id is the tie-breaker, so pages never repeat or skip a product. */
export const SORT_OPTIONS = {
  popular: { ratingCount: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
  discount: { discountPercent: -1, _id: 1 },
};

/** Delivery rules (in rupees). The server always recalculates them; the UI only displays them. */
export const FREE_DELIVERY_FROM = 999;
export const DELIVERY_FEE = 99;
export const MAX_QUANTITY_PER_ITEM = 10;

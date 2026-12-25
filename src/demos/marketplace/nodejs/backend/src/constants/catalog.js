/**
 * The marketplace's structure: many departments, each with its own sub-categories.
 * The models, the query parser, the order service and GET /api/catalog all read from here,
 * so nothing is written twice.
 */

export const STORE = {
  name: "Kartova",
  headline: "Everything you need, in one place",
  tagline: "Electronics, gadgets, clothing and home essentials from top brands.",
};

export const CATEGORIES = [
  {
    id: "electronics",
    name: "Electronics",
    icon: "🔌",
    subCategories: [
      { id: "mobiles", name: "Mobiles", icon: "📱" },
      { id: "laptops", name: "Laptops", icon: "💻" },
      { id: "televisions", name: "Televisions", icon: "📺" },
      { id: "audio", name: "Headphones & Speakers", icon: "🎧" },
    ],
  },
  {
    id: "gadgets",
    name: "Gadgets",
    icon: "⌚",
    subCategories: [
      { id: "smartwatches", name: "Smartwatches", icon: "⌚" },
      { id: "cameras", name: "Cameras", icon: "📷" },
      { id: "gaming", name: "Gaming", icon: "🎮" },
      { id: "accessories", name: "Chargers & Power Banks", icon: "🔋" },
    ],
  },
  {
    id: "clothing",
    name: "Clothing",
    icon: "👕",
    subCategories: [
      { id: "mens-clothing", name: "Men", icon: "👔" },
      { id: "womens-clothing", name: "Women", icon: "👗" },
      { id: "kids-clothing", name: "Kids", icon: "🧸" },
    ],
  },
  {
    id: "home-kitchen",
    name: "Home & Kitchen",
    icon: "🏠",
    subCategories: [
      { id: "kitchen-appliances", name: "Kitchen Appliances", icon: "🍳" },
      { id: "cookware", name: "Cookware", icon: "🥘" },
      { id: "furniture", name: "Furniture", icon: "🪑" },
    ],
  },
];

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id);
export const ALL_SUB_CATEGORY_IDS = CATEGORIES.flatMap((category) => category.subCategories.map((sub) => sub.id));

export function findCategory(id) {
  return CATEGORIES.find((category) => category.id === id);
}

/** ?sort=... → MongoDB sort, with _id as the tie-breaker. */
export const SORT_OPTIONS = {
  popular: { ratingCount: -1, _id: 1 },
  rating: { rating: -1, ratingCount: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
  discount: { discountPercent: -1, _id: 1 },
};

/** Delivery rules (in rupees). Used by the order service and shown by the UI. */
export const FREE_DELIVERY_FROM = 499;
export const DELIVERY_FEE = 40;
export const MAX_QUANTITY_PER_ITEM = 5;

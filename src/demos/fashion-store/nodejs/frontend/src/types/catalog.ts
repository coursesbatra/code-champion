export type CategoryId = "men" | "women" | "kids";

export interface SubCategory {
  id: string;
  name: string;
  icon: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  sizes: string[];
  subCategories: SubCategory[];
}

/** GET /api/catalog: the store's structure and rules, loaded once when the app starts. */
export interface Catalog {
  store: { name: string; headline: string; tagline: string };
  categories: Category[];
  delivery: { freeFrom: number; fee: number };
  maxQuantityPerItem: number;
}

/** One option of a product (here: a size) and how many pieces are left. */
export interface Variant {
  label: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  category: CategoryId;
  subCategory: string;
  price: number;
  mrp: number;
  discountPercent: number;
  colour: { name: string; hex: string };
  variantType: string; // "Size"
  variants: Variant[];
  rating: number;
  ratingCount: number;
  createdAt: string;
}

/** GET /api/products: one page of results. */
export interface ProductPage {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type CategoryId = "men" | "women" | "kids";

export interface SubCategory {
  id: string;
  name: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  sizes: string[];
  subCategories: SubCategory[];
}

/** GET /api/catalog: the store's structure and rules, loaded once when the app starts. */
export interface Catalog {
  categories: Category[];
  delivery: { freeFrom: number; fee: number };
  maxQuantityPerItem: number;
}

export interface SizeStock {
  size: string;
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
  sizes: SizeStock[];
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

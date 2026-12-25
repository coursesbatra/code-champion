/**
 * The catalog types. They mirror the API's JSON exactly: the store, its departments,
 * and products with priced variants, highlights, specs and fast delivery.
 */
export interface SubCategory {
  id: string;
  name: string;
  icon: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  subCategories: SubCategory[];
}

export interface Catalog {
  store: { name: string; headline: string; tagline: string };
  categories: Category[];
  delivery: { freeFrom: number; fee: number };
  maxQuantityPerItem: number;
}

/** "8 GB / 128 GB", "55 inch", "Black"... each with its own price and stock. */
export interface Variant {
  label: string;
  price: number;
  mrp: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  highlights: string[];
  specs: { name: string; value: string }[];
  category: string;
  subCategory: string;
  colour: { name: string; hex: string };
  variantType: string;
  variants: Variant[];
  price: number; // the cheapest variant's price ("from")
  mrp: number;
  discountPercent: number;
  fastDelivery: boolean;
  rating: number;
  ratingCount: number;
  createdAt: string;
}

export interface ProductPage {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** One product, as FreeAPI sends it. */
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  stock: number;
  brand: string;
  category: string; // e.g. "mens-shoes"
}

/** One page of products. */
export interface ProductPage {
  page: number;
  totalPages: number;
  totalItems: number;
  data: Product[];
}

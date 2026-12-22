export interface Review {
  id: string;
  name: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

/** GET /api/products/:slug/reviews */
export interface ReviewPage {
  items: Review[];
  page: number;
  totalPages: number;
  rating: number; // the product's average
  ratingCount: number;
}

export type ReviewInput = Pick<Review, "name" | "rating" | "title" | "comment">;

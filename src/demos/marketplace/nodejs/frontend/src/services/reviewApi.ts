import type { Review, ReviewInput } from "../types/review";
import { request } from "./apiClient";

/** Writing a review. Reading reviews goes through useApi, like every other GET. */
export const reviewApi = {
  add: (slug: string, input: ReviewInput) =>
    request<Review>(`/products/${encodeURIComponent(slug)}/reviews`, { method: "POST", body: JSON.stringify(input) }),
};

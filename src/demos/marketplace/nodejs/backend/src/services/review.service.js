import { Product } from "../models/product.model.js";
import { Review } from "../models/review.model.js";
import { findBySlug } from "./product.service.js";

const PAGE_SIZE = 5;

/** READ: one page of a product's reviews (newest first) plus its rating summary. */
export async function listForProduct(slug, page) {
  const product = await findBySlug(slug); // 404 if the product doesn't exist
  const filter = { product: product._id };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Review.countDocuments(filter),
  ]);

  return {
    items,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rating: product.rating,
    ratingCount: product.ratingCount,
  };
}

/**
 * CREATE a review, then update the product's average in ONE atomic update.
 * The update is a pipeline ([{ $set }]), so it can read the current rating and ratingCount
 * inside the database: new average = (average × count + new rating) / (count + 1).
 * Two reviews arriving at the same time can't overwrite each other's change.
 */
export async function addReview(slug, { name, rating, title, comment }) {
  const product = await findBySlug(slug);
  const review = await Review.create({ product: product._id, name, rating, title, comment }); // schema → 400s

  await Product.updateOne(
    { _id: product._id },
    [
      {
        $set: {
          rating: {
            $divide: [{ $add: [{ $multiply: ["$rating", "$ratingCount"] }, review.rating] }, { $add: ["$ratingCount", 1] }],
          },
          ratingCount: { $add: ["$ratingCount", 1] },
        },
      },
    ],
    { updatePipeline: true }, // Mongoose 9 asks you to opt in to pipeline updates
  );

  return review;
}

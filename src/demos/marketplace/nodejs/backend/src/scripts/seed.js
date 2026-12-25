import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { products, reviews } from "../data/products.js";
import { Product } from "../models/product.model.js";
import { Review } from "../models/review.model.js";

/**
 * Fills the marketplace with sample products and a few reviews. Run with: npm run seed
 * It deletes old products and reviews first, so you can run it again any time (orders are kept).
 * The seeded rating and ratingCount stand for older reviews; new reviews update them (see review.service.js).
 */
await connectDB();
await Promise.all([Product.deleteMany({}), Review.deleteMany({})]);

// create() (not insertMany) runs the schema hooks: each product gets its "from" price and discount.
const created = await Product.create(products);
const idBySlug = new Map(created.map((product) => [product.slug, product._id]));

await Review.create(reviews.map(({ slug, ...review }) => ({ ...review, product: idBySlug.get(slug) })));

console.log(`✅ Seeded ${created.length} products and ${reviews.length} reviews`);
await mongoose.disconnect();

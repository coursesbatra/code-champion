import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { products } from "../data/products.js";
import { Product } from "../models/product.model.js";

/**
 * Fills the store with sample products. Run with: npm run seed
 * It deletes the old products first, so you can run it again any time (orders are kept).
 */
await connectDB();
await Product.deleteMany({});
// create() (not insertMany) runs the schema hooks, so discountPercent is calculated for every product.
const created = await Product.create(products);
console.log(`✅ Seeded ${created.length} products`);
await mongoose.disconnect();

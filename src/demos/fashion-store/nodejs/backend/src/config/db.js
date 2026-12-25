import mongoose from "mongoose";
import { env } from "./env.js";

/** Connects to MongoDB once, before the server starts. */
export async function connectDB() {
  await mongoose.connect(env.mongodbUri);
  console.log(`✅ Connected to MongoDB database "${mongoose.connection.name}"`);
}

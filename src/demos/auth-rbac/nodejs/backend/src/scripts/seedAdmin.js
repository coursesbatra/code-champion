import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { ROLES } from "../config/roles.js";
import { User } from "../models/user.model.js";

/**
 * Creates the first admin (nobody can become admin through the API on their own).
 * Run once: npm run seed:admin. Uses ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from .env.
 */
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME ?? "Admin";

if (!email || !password) {
  console.error("❌ Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
  process.exit(1);
}

await connectDB();

const existing = await User.findOne({ email: email.toLowerCase() });
if (existing) {
  existing.role = ROLES.ADMIN;
  await existing.save();
  console.log(`✅ ${email} is now an admin.`);
} else {
  await User.create({ name, email, password, role: ROLES.ADMIN });
  console.log(`✅ Admin ${email} created.`);
}

await mongoose.disconnect();

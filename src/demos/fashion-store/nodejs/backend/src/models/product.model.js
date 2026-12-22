import mongoose from "mongoose";
import { ALL_SIZES, CATEGORY_IDS, findCategory } from "../constants/catalog.js";

/** One variant of a product (here: a size) and how many pieces are left. Stock is tracked per variant. */
const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, enum: ALL_SIZES },
    stock: { type: Number, required: true, min: [0, "Stock cannot be negative."] },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required."], trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true }, // used in the URL
    brand: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, required: true, enum: CATEGORY_IDS },
    subCategory: {
      type: String,
      required: true,
      validate: {
        // "dresses" is fine for women and kids, but not for men.
        validator(value) {
          return findCategory(this.category)?.subCategories.some((sub) => sub.id === value) ?? false;
        },
        message: (props) => `"${props.value}" is not a sub-category of this category.`,
      },
    },
    price: { type: Number, required: true, min: 1 }, // what the customer pays, in rupees
    mrp: { type: Number, required: true, min: 1 }, // maximum retail price, shown crossed out
    discountPercent: { type: Number, default: 0 }, // calculated below, stored so we can sort by it
    colour: {
      name: { type: String, required: true },
      hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    },
    variantType: { type: String, default: "Size" }, // what a variant is called in the UI: "Size: M"
    variants: {
      type: [variantSchema],
      validate: { validator: (variants) => variants.length > 0, message: "A product needs at least one size." },
    },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  },
);

// Runs before every validation (create and save): keep discountPercent in sync with price and MRP.
productSchema.pre("validate", function () {
  if (this.price > this.mrp) {
    this.invalidate("price", "Price cannot be higher than the MRP.");
  }
  this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
});

// The shop page filters by category + sub-category and sorts by price: one index serves both.
productSchema.index({ category: 1, subCategory: 1, price: 1 });

export const Product = mongoose.model("Product", productSchema);

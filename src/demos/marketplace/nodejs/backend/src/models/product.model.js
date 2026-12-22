import mongoose from "mongoose";
import { CATEGORY_IDS, findCategory } from "../constants/catalog.js";

/**
 * One variant: "8 GB / 128 GB", "55 inch", "Black", "M"... Every variant has its OWN
 * price and stock: the 256 GB phone costs more than the 128 GB one.
 */
const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    price: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 1 },
    stock: { type: Number, required: true, min: [0, "Stock cannot be negative."] },
  },
  { _id: false },
);

/** A row of the "Specifications" table: { name: "Battery", value: "5000 mAh" }. */
const specSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required."], trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    highlights: [{ type: String, trim: true, maxlength: 160 }], // the "About this item" bullet points
    specs: [specSchema],
    category: { type: String, required: true, enum: CATEGORY_IDS },
    subCategory: {
      type: String,
      required: true,
      validate: {
        validator(value) {
          return findCategory(this.category)?.subCategories.some((sub) => sub.id === value) ?? false;
        },
        message: (props) => `"${props.value}" is not a sub-category of this category.`,
      },
    },
    colour: {
      name: { type: String, required: true },
      hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    },
    variantType: { type: String, required: true, default: "Model" }, // "Storage", "Size", "Colour"...
    variants: {
      type: [variantSchema],
      validate: { validator: (variants) => variants.length > 0, message: "A product needs at least one variant." },
    },
    // The "from" price: the cheapest variant. Stored (not calculated on the fly) so we can filter and sort by it.
    price: { type: Number, min: 1 },
    mrp: { type: Number, min: 1 },
    discountPercent: { type: Number, default: 0 },
    fastDelivery: { type: Boolean, default: false }, // "Get it tomorrow" badge and filter
    rating: { type: Number, min: 0, max: 5, default: 0 }, // average of all reviews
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

// Before every validation: check each variant's price, then copy the cheapest one to the product.
productSchema.pre("validate", function () {
  this.variants.forEach((variant, index) => {
    if (variant.price > variant.mrp) this.invalidate(`variants.${index}.price`, "Price cannot be higher than the MRP.");
  });
  const cheapest = [...this.variants].sort((a, b) => a.price - b.price)[0];
  if (cheapest) {
    this.price = cheapest.price;
    this.mrp = cheapest.mrp;
    this.discountPercent = Math.round(((cheapest.mrp - cheapest.price) / cheapest.mrp) * 100);
  }
});

productSchema.index({ category: 1, subCategory: 1, price: 1 });
productSchema.index({ brand: 1 });

export const Product = mongoose.model("Product", productSchema);

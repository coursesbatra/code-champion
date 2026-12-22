import mongoose from "mongoose";

/**
 * Reviews live in their OWN collection, not inside the product: a popular product can have
 * thousands, and a MongoDB document is limited to 16 MB. The product only keeps the summary
 * (rating average and ratingCount), which the review service updates.
 */
const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [40, "Name must be 40 characters or less."],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: [1, "Rating must be between 1 and 5."],
      max: [5, "Rating must be between 1 and 5."],
      validate: { validator: Number.isInteger, message: "Rating must be a whole number." },
    },
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [80, "Title must be 80 characters or less."],
    },
    comment: {
      type: String,
      required: [true, "Review text is required."],
      trim: true,
      maxlength: [1000, "Review must be 1000 characters or less."],
    },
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

// "Newest reviews of this product" is the only query: one index serves it.
reviewSchema.index({ product: 1, createdAt: -1 });

export const Review = mongoose.model("Review", reviewSchema);

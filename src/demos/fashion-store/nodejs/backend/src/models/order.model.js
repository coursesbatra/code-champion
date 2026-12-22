import mongoose from "mongoose";

/**
 * One line of an order. Name, brand and prices are COPIED from the product at checkout time,
 * so an old order still shows what the customer paid, even if the product changes later.
 */
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    colourHex: { type: String, required: true },
    subCategory: { type: String, required: true },
    variantType: { type: String, required: true }, // e.g. "Size"
    variant: { type: String, required: true }, // e.g. "M"
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
  },
  { _id: false },
);

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required."], trim: true, maxlength: 80 },
    phone: {
      type: String,
      required: [true, "Phone is required."],
      trim: true,
      match: [/^[6-9]\d{9}$/, "Phone must be a 10-digit Indian mobile number."],
    },
    address: { type: String, required: [true, "Address is required."], trim: true, maxlength: 200 },
    city: { type: String, required: [true, "City is required."], trim: true, maxlength: 60 },
    pincode: { type: String, required: [true, "Pincode is required."], trim: true, match: [/^\d{6}$/, "Pincode must be 6 digits."] },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    customer: { type: customerSchema, required: true },
    items: [orderItemSchema],
    mrpTotal: { type: Number, required: true },
    discount: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["cod"], default: "cod" }, // cash on delivery: no payment provider
    status: { type: String, enum: ["placed", "shipped", "delivered", "cancelled"], default: "placed" },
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

export const Order = mongoose.model("Order", orderSchema);

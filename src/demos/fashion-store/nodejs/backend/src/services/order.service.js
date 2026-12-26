import mongoose from "mongoose";
import { DELIVERY_FEE, FREE_DELIVERY_FROM, MAX_QUANTITY_PER_ITEM } from "../constants/catalog.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { HttpError } from "../utils/HttpError.js";

/**
 * Checks the bag sent by the browser: shape only (ids, variants, quantities).
 * A variant is what the shopper picked: a size ("M"), a storage option ("256 GB"), a colour...
 * Prices are NOT read from the request: the browser could send any price.
 */
function readItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, "Your bag is empty.");
  if (items.length > 20) throw new HttpError(400, "An order can have at most 20 different items.");

  // The same product + variant twice becomes one line with the quantities added up.
  const lines = new Map();
  for (const item of items) {
    const { productId, variant, quantity } = item ?? {};
    if (!mongoose.isObjectIdOrHexString(productId)) throw new HttpError(400, "Every item needs a valid productId.");
    if (typeof variant !== "string" || variant === "") throw new HttpError(400, "Every item needs a variant (e.g. a size).");
    if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Quantity must be a whole number of 1 or more.");

    const key = `${productId}:${variant}`;
    const total = (lines.get(key)?.quantity ?? 0) + quantity;
    if (total > MAX_QUANTITY_PER_ITEM) {
      throw new HttpError(400, `You can buy at most ${MAX_QUANTITY_PER_ITEM} of one item in one variant.`);
    }
    lines.set(key, { productId, variant, quantity: total });
  }
  return [...lines.values()];
}

/** Takes `quantity` pieces of one variant out of stock, but only if enough are left (one atomic update). */
async function reserve({ productId, variant, quantity }) {
  const result = await Product.updateOne(
    { _id: productId, variants: { $elemMatch: { label: variant, stock: { $gte: quantity } } } },
    { $inc: { "variants.$.stock": -quantity } },
  );
  return result.modifiedCount === 1;
}

/** Puts pieces back, e.g. when a later item in the same order is sold out. */
async function release({ productId, variant, quantity }) {
  await Product.updateOne({ _id: productId, "variants.label": variant }, { $inc: { "variants.$.stock": quantity } });
}

/** "Only 2 left of X in size M." / "X is sold out in storage 256 GB." */
function stockMessage(product, line) {
  const left = product.variants.find((entry) => entry.label === line.variant).stock;
  const where = `in ${product.variantType.toLowerCase()} ${line.variant}`;
  return left > 0 ? `Only ${left} left of ${product.name} ${where}.` : `${product.name} is sold out ${where}.`;
}

/** Pure maths, easy to test: the same rules the bag page shows. */
export function calculateTotals(items) {
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = itemsTotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { mrpTotal, discount: mrpTotal - itemsTotal, deliveryFee, total: itemsTotal + deliveryFee };
}

/**
 * PLACE ORDER
 * 1. check the bag's shape  2. load the real products and prices  3. validate the whole order
 * 4. reserve stock, variant by variant  5. save. If anything fails after step 4 starts, the reserved stock is put back.
 */
export async function placeOrder({ customer, items }) {
  if (typeof customer !== "object" || customer === null) {
    throw new HttpError(400, "Delivery details are required.");
  }
  const lines = readItems(items);

  const products = await Product.find({ _id: { $in: lines.map((line) => line.productId) } });
  const byId = new Map(products.map((product) => [product.id, product]));

  const orderItems = lines.map((line) => {
    const product = byId.get(line.productId);
    if (!product) throw new HttpError(404, "A product in your bag is no longer available.");
    const variant = product.variants.find((entry) => entry.label === line.variant);
    if (!variant) {
      throw new HttpError(400, `${product.name} is not sold in ${product.variantType.toLowerCase()} ${line.variant}.`);
    }
    return {
      product: product._id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      colourHex: product.colour.hex,
      subCategory: product.subCategory,
      variantType: product.variantType,
      variant: line.variant,
      quantity: line.quantity,
      // From the database, never from the request. A variant may have its own price (256 GB costs more);
      // if it doesn't (clothing sizes), the product's price is used.
      price: variant.price ?? product.price,
      mrp: variant.mrp ?? product.mrp,
    };
  });

  // Build and validate the order BEFORE touching stock: a wrong pincode should never reserve anything.
  const order = new Order({ customer, items: orderItems, ...calculateTotals(orderItems) });
  await order.validate();

  const reserved = [];
  try {
    for (const line of lines) {
      if (!(await reserve(line))) {
        throw new HttpError(409, stockMessage(byId.get(line.productId), line));
      }
      reserved.push(line);
    }

    return await order.save();
  } catch (err) {
    await Promise.all(reserved.map(release)); // undo: never lose stock because an order failed
    throw err;
  }
}

/** READ one order (the confirmation page). */
export async function findById(id) {
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, `Order ${id} not found.`);
  return order;
}

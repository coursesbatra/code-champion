/**
 * Sample products for `npm run seed`: 3 categories × 4 sub-categories × 3 products.
 * Brands are made up. Stock varies on purpose: some sizes are low (2 left) or sold out (0).
 */

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const KIDS_SIZES = ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"];

/** "Classic Crew Neck Tee" + "Navy" → "classic-crew-neck-tee-navy" */
function slugify(...parts) {
  return parts
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Builds one product. `stock` lists pieces per size, in the same order as the sizes. */
function product({ category, subCategory, name, brand, colour, hex, price, mrp, rating, ratingCount, stock, description }) {
  const sizeNames = category === "kids" ? KIDS_SIZES : ADULT_SIZES;
  return {
    name,
    slug: slugify(name, colour),
    brand,
    description,
    category,
    subCategory,
    price,
    mrp,
    colour: { name: colour, hex },
    variantType: "Size",
    variants: sizeNames.map((label, index) => ({ label, stock: stock[index] ?? 0 })),
    rating,
    ratingCount,
  };
}

const men = [
  // T-shirts
  { subCategory: "t-shirts", name: "Classic Crew Neck Tee", brand: "Northweave", colour: "Navy", hex: "#1e3a5f", price: 499, mrp: 999, rating: 4.3, ratingCount: 2310, stock: [5, 12, 20, 18, 9, 4], description: "Soft 100% cotton tee with a regular fit and ribbed crew neck. An everyday essential." },
  { subCategory: "t-shirts", name: "Graphic Print Oversized Tee", brand: "Metro Tailor", colour: "Black", hex: "#111827", price: 699, mrp: 1299, rating: 4.1, ratingCount: 864, stock: [0, 6, 10, 10, 2, 0], description: "Drop-shoulder oversized tee with a bold city-skyline print on the back." },
  { subCategory: "t-shirts", name: "Striped Polo T-shirt", brand: "Coastline Co.", colour: "White", hex: "#e5e7eb", price: 899, mrp: 1499, rating: 4.4, ratingCount: 512, stock: [3, 8, 14, 12, 7, 3], description: "Pique cotton polo with thin navy stripes, two-button placket and a flat-knit collar." },
  // Shirts
  { subCategory: "shirts", name: "Slim Fit Oxford Shirt", brand: "Northweave", colour: "Sky Blue", hex: "#7dd3fc", price: 1199, mrp: 1999, rating: 4.5, ratingCount: 1420, stock: [2, 9, 15, 15, 8, 2], description: "Breathable oxford cotton with a button-down collar. Smart for the office, easy for weekends." },
  { subCategory: "shirts", name: "Linen Blend Casual Shirt", brand: "Saffron Lane", colour: "Olive", hex: "#65763a", price: 1399, mrp: 2499, rating: 4.2, ratingCount: 377, stock: [0, 4, 7, 7, 3, 1], description: "Light linen-cotton blend with a relaxed fit and roll-up sleeves for warm days." },
  { subCategory: "shirts", name: "Checked Flannel Shirt", brand: "Banyan Threads", colour: "Red", hex: "#b91c1c", price: 999, mrp: 1799, rating: 4.0, ratingCount: 298, stock: [1, 5, 8, 6, 4, 0], description: "Brushed cotton flannel in a classic red check. Wear it buttoned or open over a tee." },
  // Jeans
  { subCategory: "jeans", name: "Slim Fit Stretch Jeans", brand: "Indigo Mill", colour: "Dark Blue", hex: "#1e3a8a", price: 1299, mrp: 2599, rating: 4.3, ratingCount: 3105, stock: [4, 10, 16, 16, 10, 5], description: "Mid-rise slim jeans with 2% stretch for comfort. Five pockets, zip fly." },
  { subCategory: "jeans", name: "Relaxed Straight Jeans", brand: "Indigo Mill", colour: "Light Wash", hex: "#93c5fd", price: 1499, mrp: 2799, rating: 4.1, ratingCount: 740, stock: [0, 3, 9, 9, 6, 2], description: "Straight-leg jeans with a relaxed thigh and a vintage light wash." },
  { subCategory: "jeans", name: "Tapered Black Jeans", brand: "Metro Tailor", colour: "Black", hex: "#1f2937", price: 1599, mrp: 2999, rating: 4.4, ratingCount: 965, stock: [2, 6, 11, 10, 5, 2], description: "Clean black denim with a tapered leg that sits neatly over sneakers." },
  // Jackets
  { subCategory: "jackets", name: "Denim Trucker Jacket", brand: "Indigo Mill", colour: "Mid Blue", hex: "#3b82f6", price: 2199, mrp: 3999, rating: 4.6, ratingCount: 688, stock: [1, 4, 6, 6, 3, 1], description: "The classic trucker: chest pockets, button front and a slightly cropped fit." },
  { subCategory: "jackets", name: "Quilted Puffer Jacket", brand: "Coastline Co.", colour: "Charcoal", hex: "#374151", price: 2999, mrp: 5999, rating: 4.5, ratingCount: 421, stock: [0, 2, 5, 5, 2, 0], description: "Lightweight padded puffer with a stand collar and zip pockets. Packs into its own pouch." },
  { subCategory: "jackets", name: "Cotton Bomber Jacket", brand: "Metro Tailor", colour: "Olive", hex: "#4d5b2b", price: 1999, mrp: 3499, rating: 4.2, ratingCount: 233, stock: [2, 5, 7, 7, 4, 2], description: "Cotton twill bomber with ribbed cuffs and hem, and a zip sleeve pocket." },
].map((item) => product({ ...item, category: "men" }));

const women = [
  // Tops
  { subCategory: "tops", name: "Ruffle Sleeve Top", brand: "Saffron Lane", colour: "Peach", hex: "#fdba74", price: 649, mrp: 1299, rating: 4.2, ratingCount: 980, stock: [6, 10, 12, 9, 4, 2], description: "Flowy crepe top with ruffled short sleeves and a round neck." },
  { subCategory: "tops", name: "Ribbed Fitted Top", brand: "Northweave", colour: "Black", hex: "#111827", price: 549, mrp: 999, rating: 4.4, ratingCount: 1530, stock: [8, 14, 16, 12, 6, 0], description: "Stretchy ribbed knit with a square neck. Pairs with everything." },
  { subCategory: "tops", name: "Embroidered Peasant Top", brand: "Banyan Threads", colour: "White", hex: "#f3f4f6", price: 899, mrp: 1699, rating: 4.3, ratingCount: 412, stock: [2, 5, 7, 6, 3, 1], description: "Cotton peasant top with delicate floral embroidery at the yoke." },
  // Dresses
  { subCategory: "dresses", name: "Floral Wrap Midi Dress", brand: "Saffron Lane", colour: "Teal", hex: "#0f766e", price: 1499, mrp: 2999, rating: 4.5, ratingCount: 1210, stock: [3, 7, 9, 8, 4, 2], description: "V-neck wrap dress with a tie waist and a flowing midi skirt in a soft floral print." },
  { subCategory: "dresses", name: "Tiered Maxi Dress", brand: "Coastline Co.", colour: "Mustard", hex: "#ca8a04", price: 1799, mrp: 3299, rating: 4.3, ratingCount: 455, stock: [1, 4, 6, 6, 2, 0], description: "Breezy cotton maxi with three tiers and thin adjustable straps." },
  { subCategory: "dresses", name: "Shirt Dress with Belt", brand: "Northweave", colour: "Navy", hex: "#1e3a5f", price: 1299, mrp: 2499, rating: 4.1, ratingCount: 302, stock: [2, 5, 8, 7, 3, 1], description: "Button-through shirt dress with a self-fabric belt and roll-up sleeves." },
  // Kurtas
  { subCategory: "kurtas", name: "Straight Cotton Kurta", brand: "Banyan Threads", colour: "Indigo", hex: "#3730a3", price: 799, mrp: 1599, rating: 4.4, ratingCount: 2650, stock: [5, 12, 18, 15, 8, 4], description: "Hand-block style print on pure cotton, with a mandarin collar and three-quarter sleeves." },
  { subCategory: "kurtas", name: "Anarkali Flared Kurta", brand: "Saffron Lane", colour: "Maroon", hex: "#881337", price: 1599, mrp: 3199, rating: 4.6, ratingCount: 870, stock: [1, 4, 6, 5, 2, 0], description: "Flared anarkali with gold-tone print at the hem and a round neck." },
  { subCategory: "kurtas", name: "A-Line Printed Kurta", brand: "Banyan Threads", colour: "Mint", hex: "#6ee7b7", price: 999, mrp: 1799, rating: 4.2, ratingCount: 640, stock: [3, 8, 10, 9, 5, 2], description: "A-line rayon kurta with a small geometric print and side slits." },
  // Jeans
  { subCategory: "jeans", name: "High Rise Skinny Jeans", brand: "Indigo Mill", colour: "Dark Blue", hex: "#1e3a8a", price: 1199, mrp: 2399, rating: 4.3, ratingCount: 2210, stock: [6, 12, 14, 10, 5, 2], description: "High-rise skinny jeans with stretch that keeps its shape all day." },
  { subCategory: "jeans", name: "Wide Leg Jeans", brand: "Indigo Mill", colour: "Light Wash", hex: "#bfdbfe", price: 1599, mrp: 2999, rating: 4.4, ratingCount: 690, stock: [2, 6, 8, 7, 3, 0], description: "Relaxed wide-leg jeans with a high waist and a soft vintage wash." },
  { subCategory: "jeans", name: "Mom Fit Jeans", brand: "Coastline Co.", colour: "Mid Blue", hex: "#60a5fa", price: 1399, mrp: 2599, rating: 4.2, ratingCount: 488, stock: [3, 7, 9, 8, 4, 1], description: "Mom fit with a tapered ankle and a slightly cropped length." },
].map((item) => product({ ...item, category: "women" }));

const kids = [
  // T-shirts
  { subCategory: "t-shirts", name: "Dino Print Tee", brand: "Little Sprout", colour: "Green", hex: "#16a34a", price: 349, mrp: 699, rating: 4.6, ratingCount: 1320, stock: [10, 12, 12, 8, 5], description: "Soft cotton tee with a friendly dinosaur print. Tag-free neck for comfort." },
  { subCategory: "t-shirts", name: "Rainbow Stripe Tee", brand: "Little Sprout", colour: "Multicolour", hex: "#f472b6", price: 399, mrp: 799, rating: 4.5, ratingCount: 760, stock: [6, 8, 8, 6, 0], description: "Bright rainbow stripes on breathable cotton jersey." },
  { subCategory: "t-shirts", name: "Space Explorer Tee", brand: "Coastline Co.", colour: "Navy", hex: "#1e3a5f", price: 449, mrp: 899, rating: 4.4, ratingCount: 410, stock: [4, 6, 6, 5, 2], description: "Glow-in-the-dark rocket print. A bedtime favourite." },
  // Shirts
  { subCategory: "shirts", name: "Checked Cotton Shirt", brand: "Little Sprout", colour: "Blue", hex: "#2563eb", price: 549, mrp: 1099, rating: 4.3, ratingCount: 380, stock: [3, 6, 7, 6, 4], description: "Short-sleeve checked shirt with easy snap buttons." },
  { subCategory: "shirts", name: "Denim Look Shirt", brand: "Indigo Mill", colour: "Mid Blue", hex: "#3b82f6", price: 649, mrp: 1299, rating: 4.2, ratingCount: 215, stock: [2, 4, 5, 4, 1], description: "Soft chambray shirt that looks like denim but feels like cotton." },
  { subCategory: "shirts", name: "Festive Kurta Shirt", brand: "Banyan Threads", colour: "Yellow", hex: "#facc15", price: 749, mrp: 1499, rating: 4.5, ratingCount: 290, stock: [0, 3, 5, 4, 2], description: "Short kurta-style shirt with a mandarin collar, for festivals and family functions." },
  // Dresses
  { subCategory: "dresses", name: "Floral Party Dress", brand: "Little Sprout", colour: "Pink", hex: "#f9a8d4", price: 899, mrp: 1799, rating: 4.6, ratingCount: 830, stock: [4, 6, 6, 5, 3], description: "Twirly party dress with a floral print and a soft tulle lining." },
  { subCategory: "dresses", name: "Denim Pinafore Dress", brand: "Indigo Mill", colour: "Dark Blue", hex: "#1e40af", price: 799, mrp: 1499, rating: 4.3, ratingCount: 260, stock: [2, 4, 4, 3, 0], description: "Denim pinafore with adjustable straps. Layer it over a tee." },
  { subCategory: "dresses", name: "Cotton Frock with Bow", brand: "Saffron Lane", colour: "Lavender", hex: "#c4b5fd", price: 599, mrp: 1199, rating: 4.4, ratingCount: 345, stock: [5, 6, 6, 4, 2], description: "Sleeveless cotton frock with a bow at the waist." },
  // Shorts
  { subCategory: "shorts", name: "Cargo Shorts", brand: "Coastline Co.", colour: "Khaki", hex: "#a16207", price: 449, mrp: 899, rating: 4.3, ratingCount: 510, stock: [6, 8, 8, 6, 4], description: "Twill cargo shorts with side pockets and an elastic waist." },
  { subCategory: "shorts", name: "Denim Shorts", brand: "Indigo Mill", colour: "Light Wash", hex: "#93c5fd", price: 499, mrp: 999, rating: 4.2, ratingCount: 330, stock: [3, 5, 5, 4, 2], description: "Soft stretch denim shorts with a turn-up hem." },
  { subCategory: "shorts", name: "Jogger Shorts", brand: "Little Sprout", colour: "Grey", hex: "#9ca3af", price: 349, mrp: 699, rating: 4.4, ratingCount: 620, stock: [8, 10, 10, 8, 5], description: "Cotton fleece jogger shorts with a drawstring waist." },
].map((item) => product({ ...item, category: "kids" }));

export const products = [...men, ...women, ...kids];

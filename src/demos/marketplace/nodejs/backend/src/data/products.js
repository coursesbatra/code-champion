/**
 * Sample products for `npm run seed`: 4 departments, 14 sub-categories, 2 products each.
 * Brands are made up. Every variant has its own price and stock; some are low (1–2) or sold out (0).
 */

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** v("8 GB / 128 GB", 17999, 21999, 12) → one variant */
const v = (label, price, mrp, stock) => ({ label, price, mrp, stock });

/** [["Battery", "5000 mAh"], ...] → [{ name, value }, ...] */
const specs = (rows) => rows.map(([name, value]) => ({ name, value }));

function product({ category, subCategory, name, brand, colour, hex, variantType = "Model", variants, highlights, specRows, description, rating, ratingCount, fastDelivery = true }) {
  return {
    name,
    slug: slugify(name),
    brand,
    description,
    highlights,
    specs: specs(specRows),
    category,
    subCategory,
    colour: { name: colour, hex },
    variantType,
    variants,
    fastDelivery,
    rating,
    ratingCount,
  };
}

const electronics = [
  {
    subCategory: "mobiles", name: "Zentra X5 5G", brand: "Zentra", colour: "Midnight Blue", hex: "#1e3a8a", variantType: "Storage",
    variants: [v("8 GB / 128 GB", 17999, 21999, 12), v("8 GB / 256 GB", 19999, 23999, 4), v("12 GB / 256 GB", 22999, 26999, 0)],
    highlights: ["6.6-inch AMOLED display with a 120 Hz refresh rate", "50 MP main camera with night mode", "5000 mAh battery with 45 W fast charging", "5G ready, dual SIM"],
    specRows: [["Display", "6.6\" AMOLED, 120 Hz"], ["Processor", "Octa-core 2.4 GHz"], ["Rear camera", "50 MP + 8 MP"], ["Battery", "5000 mAh"], ["Operating system", "Android"]],
    description: "A fast, good-looking 5G phone with a smooth AMOLED screen and a battery that lasts all day.", rating: 4.3, ratingCount: 8412,
  },
  {
    subCategory: "mobiles", name: "Novix Lite 4G", brand: "Novix", colour: "Graphite", hex: "#374151", variantType: "Storage",
    variants: [v("4 GB / 64 GB", 8999, 11999, 20), v("6 GB / 128 GB", 10499, 13499, 7)],
    highlights: ["6.5-inch HD+ display", "13 MP dual camera", "6000 mAh battery: two days of normal use"],
    specRows: [["Display", "6.5\" HD+ LCD"], ["Processor", "Octa-core 2.0 GHz"], ["Rear camera", "13 MP + 2 MP"], ["Battery", "6000 mAh"]],
    description: "A simple, reliable phone with a huge battery, made for calls, chats and videos.", rating: 4.0, ratingCount: 3120,
  },
  {
    subCategory: "laptops", name: "Voltix Pro 14", brand: "Voltix", colour: "Space Grey", hex: "#4b5563", variantType: "Configuration",
    variants: [v("Core i5 / 16 GB / 512 GB", 58990, 72990, 5), v("Core i7 / 16 GB / 1 TB", 74990, 89990, 2)],
    highlights: ["14-inch 2.2K display, 100% sRGB", "Backlit keyboard and fingerprint login", "Weighs just 1.3 kg", "Up to 12 hours of battery"],
    specRows: [["Display", "14\" 2.2K IPS"], ["Memory", "16 GB DDR5"], ["Weight", "1.3 kg"], ["Battery life", "Up to 12 hours"], ["Ports", "2× USB-C, 1× USB-A, HDMI"]],
    description: "A thin and light laptop for work and study, with a sharp screen and all-day battery.", rating: 4.5, ratingCount: 1265,
  },
  {
    subCategory: "laptops", name: "Novix Book 15", brand: "Novix", colour: "Silver", hex: "#9ca3af", variantType: "Configuration",
    variants: [v("Ryzen 5 / 8 GB / 512 GB", 42990, 54990, 8), v("Ryzen 7 / 16 GB / 512 GB", 52990, 64990, 3)],
    highlights: ["15.6-inch Full HD anti-glare display", "Number pad on the keyboard", "Fast SSD storage"],
    specRows: [["Display", "15.6\" Full HD"], ["Storage", "512 GB SSD"], ["Weight", "1.7 kg"], ["Operating system", "Windows"]],
    description: "A roomy everyday laptop with a big screen and a full keyboard.", rating: 4.1, ratingCount: 980, fastDelivery: false,
  },
  {
    subCategory: "televisions", name: "Lumora 4K Ultra HD Smart TV", brand: "Lumora", colour: "Black", hex: "#111827", variantType: "Screen size",
    variants: [v("43 inch", 24999, 34999, 6), v("55 inch", 36999, 49999, 3), v("65 inch", 54999, 74999, 1)],
    highlights: ["4K Ultra HD with HDR10", "Built-in apps and voice remote", "30 W speakers with Dolby Audio"],
    specRows: [["Resolution", "3840 × 2160 (4K)"], ["Refresh rate", "60 Hz"], ["Sound", "30 W"], ["Connectivity", "3× HDMI, 2× USB, Wi-Fi"]],
    description: "Big, bright 4K picture and all your streaming apps in one place.", rating: 4.4, ratingCount: 5530, fastDelivery: false,
  },
  {
    subCategory: "televisions", name: "Lumora HD Ready Smart TV 32\"", brand: "Lumora", colour: "Black", hex: "#1f2937",
    variants: [v("Standard", 11499, 17999, 10)],
    highlights: ["32-inch HD Ready screen", "Smart apps built in", "Wall mount included"],
    specRows: [["Resolution", "1366 × 768"], ["Sound", "20 W"], ["Connectivity", "2× HDMI, 1× USB, Wi-Fi"]],
    description: "A compact smart TV that fits a bedroom or a small living room.", rating: 4.0, ratingCount: 2210,
  },
  {
    subCategory: "audio", name: "Sonique Air Buds Pro", brand: "Sonique", colour: "Black", hex: "#0f172a", variantType: "Colour",
    variants: [v("Black", 2499, 4999, 30), v("White", 2499, 4999, 0)],
    highlights: ["Active noise cancellation up to 35 dB", "40 hours total playback with the case", "Low-latency game mode"],
    specRows: [["Playback", "Up to 40 hours"], ["Bluetooth", "5.3"], ["Water resistance", "IPX5"], ["Charging", "USB-C, 10 min = 2 hours"]],
    description: "Wireless earbuds with noise cancellation and a battery that keeps going.", rating: 4.2, ratingCount: 12890,
  },
  {
    subCategory: "audio", name: "Sonique Boom Portable Speaker", brand: "Sonique", colour: "Ocean Blue", hex: "#0369a1", variantType: "Colour",
    variants: [v("Ocean Blue", 3299, 5999, 9), v("Black", 3299, 5999, 14)],
    highlights: ["Deep bass with 20 W output", "Waterproof (IP67): take it to the pool", "12 hours of playback"],
    specRows: [["Output", "20 W"], ["Battery", "12 hours"], ["Water resistance", "IP67"]],
    description: "A tough, waterproof speaker with big sound for trips and parties.", rating: 4.4, ratingCount: 4320,
  },
].map((item) => product({ ...item, category: "electronics" }));

const gadgets = [
  {
    subCategory: "smartwatches", name: "Pulse Fit 3 Smartwatch", brand: "Pulse", colour: "Black", hex: "#111827", variantType: "Colour",
    variants: [v("Black", 2999, 6999, 18), v("Rose Gold", 2999, 6999, 2)],
    highlights: ["1.9-inch AMOLED always-on display", "Heart rate, SpO2 and sleep tracking", "Bluetooth calling", "7-day battery"],
    specRows: [["Display", "1.9\" AMOLED"], ["Battery", "Up to 7 days"], ["Water resistance", "IP68"], ["Sports modes", "100+"]],
    description: "A bright, comfortable smartwatch that tracks your health and takes calls.", rating: 4.1, ratingCount: 9310,
  },
  {
    subCategory: "smartwatches", name: "Pulse Active GPS Watch", brand: "Pulse", colour: "Olive", hex: "#4d5b2b",
    variants: [v("Standard", 7999, 11999, 6)],
    highlights: ["Built-in GPS for runs and rides", "14-day battery", "5 ATM water resistance for swimming"],
    specRows: [["GPS", "Built in"], ["Battery", "Up to 14 days"], ["Water resistance", "5 ATM"]],
    description: "A sports watch with accurate GPS and a battery that lasts two weeks.", rating: 4.5, ratingCount: 1140,
  },
  {
    subCategory: "cameras", name: "Optiq Snap 24MP Mirrorless Camera", brand: "Optiq", colour: "Black", hex: "#1f2937", variantType: "Kit",
    variants: [v("Body only", 44990, 52990, 3), v("With 18-55 mm lens", 51990, 61990, 2)],
    highlights: ["24 MP APS-C sensor", "4K video at 30 fps", "Flip screen for vlogging", "Wi-Fi photo transfer"],
    specRows: [["Sensor", "24 MP APS-C"], ["Video", "4K 30 fps"], ["Screen", "3\" flip touchscreen"], ["Weight", "390 g"]],
    description: "A light mirrorless camera for great photos and 4K video, ideal for beginners and creators.", rating: 4.6, ratingCount: 640, fastDelivery: false,
  },
  {
    subCategory: "cameras", name: "Optiq Action Cam 4K", brand: "Optiq", colour: "Grey", hex: "#6b7280",
    variants: [v("Standard", 6499, 9999, 11)],
    highlights: ["4K video with image stabilisation", "Waterproof case to 30 m", "Mounts included"],
    specRows: [["Video", "4K 30 fps"], ["Waterproof", "30 m with case"], ["Battery", "2 × 1350 mAh"]],
    description: "Strap it to a helmet or a bike and record smooth 4K adventures.", rating: 4.0, ratingCount: 2170,
  },
  {
    subCategory: "gaming", name: "Arcadia Pro Wireless Controller", brand: "Arcadia", colour: "Black", hex: "#111827", variantType: "Colour",
    variants: [v("Black", 3499, 4499, 15), v("Arctic White", 3699, 4699, 5)],
    highlights: ["Works with PC and Android", "Hall-effect sticks: no drift", "30-hour battery"],
    specRows: [["Connection", "Bluetooth, 2.4 GHz, USB-C"], ["Battery", "30 hours"], ["Compatible with", "PC, Android"]],
    description: "A comfortable wireless controller with drift-free sticks.", rating: 4.3, ratingCount: 2045,
  },
  {
    subCategory: "gaming", name: "Arcadia RGB Gaming Mouse", brand: "Arcadia", colour: "Black", hex: "#0f172a",
    variants: [v("Standard", 1299, 2499, 40)],
    highlights: ["Up to 12,000 DPI sensor", "7 programmable buttons", "RGB lighting"],
    specRows: [["Sensor", "12,000 DPI"], ["Buttons", "7"], ["Weight", "78 g"]],
    description: "A light, precise gaming mouse with buttons you can program.", rating: 4.2, ratingCount: 5630,
  },
  {
    subCategory: "accessories", name: "Chargex 20000 mAh Power Bank", brand: "Chargex", colour: "Black", hex: "#1f2937", variantType: "Colour",
    variants: [v("Black", 1499, 2999, 25), v("White", 1499, 2999, 12)],
    highlights: ["Charges a phone about 4 times", "22.5 W fast charging", "Charges 3 devices at once"],
    specRows: [["Capacity", "20000 mAh"], ["Output", "22.5 W"], ["Ports", "2× USB-A, 1× USB-C"]],
    description: "A slim, high-capacity power bank for long days and trips.", rating: 4.3, ratingCount: 15400,
  },
  {
    subCategory: "accessories", name: "Chargex 65W GaN Fast Charger", brand: "Chargex", colour: "White", hex: "#e5e7eb",
    variants: [v("Standard", 1999, 3499, 9)],
    highlights: ["Charges a laptop, phone and earbuds together", "Compact GaN design", "Over-heat protection"],
    specRows: [["Output", "65 W"], ["Ports", "2× USB-C, 1× USB-A"]],
    description: "One small charger for your laptop and phone.", rating: 4.5, ratingCount: 3890,
  },
].map((item) => product({ ...item, category: "gadgets" }));

const clothing = [
  {
    subCategory: "mens-clothing", name: "Cottonway Classic Crew Neck Tee", brand: "Cottonway", colour: "Navy", hex: "#1e3a5f", variantType: "Size",
    variants: [v("S", 499, 999, 12), v("M", 499, 999, 20), v("L", 499, 999, 18), v("XL", 499, 999, 0)],
    highlights: ["100% cotton", "Regular fit", "Machine wash"],
    specRows: [["Fabric", "100% cotton"], ["Fit", "Regular"], ["Sleeve", "Short"]],
    description: "Soft cotton tee with a ribbed crew neck. An everyday essential.", rating: 4.3, ratingCount: 2310,
  },
  {
    subCategory: "mens-clothing", name: "Indigo Mill Slim Fit Jeans", brand: "Indigo Mill", colour: "Dark Blue", hex: "#1e3a8a", variantType: "Waist",
    variants: [v("30", 1299, 2599, 8), v("32", 1299, 2599, 14), v("34", 1299, 2599, 9), v("36", 1299, 2599, 2)],
    highlights: ["Stretch denim", "Mid rise", "Five pockets"],
    specRows: [["Fabric", "98% cotton, 2% elastane"], ["Fit", "Slim"], ["Rise", "Mid"]],
    description: "Comfortable slim jeans with a little stretch.", rating: 4.2, ratingCount: 3105,
  },
  {
    subCategory: "womens-clothing", name: "Saffron Lane Floral Wrap Dress", brand: "Saffron Lane", colour: "Teal", hex: "#0f766e", variantType: "Size",
    variants: [v("XS", 1499, 2999, 3), v("S", 1499, 2999, 7), v("M", 1499, 2999, 9), v("L", 1499, 2999, 4)],
    highlights: ["V-neck with a tie waist", "Midi length", "Soft viscose fabric"],
    specRows: [["Fabric", "Viscose"], ["Length", "Midi"], ["Neck", "V-neck"]],
    description: "A flowing wrap dress in a soft floral print.", rating: 4.5, ratingCount: 1210,
  },
  {
    subCategory: "womens-clothing", name: "Banyan Threads Straight Cotton Kurta", brand: "Banyan Threads", colour: "Indigo", hex: "#3730a3", variantType: "Size",
    variants: [v("S", 799, 1599, 12), v("M", 799, 1599, 18), v("L", 799, 1599, 15), v("XL", 799, 1599, 8)],
    highlights: ["Pure cotton", "Mandarin collar", "Three-quarter sleeves"],
    specRows: [["Fabric", "100% cotton"], ["Fit", "Straight"], ["Sleeve", "Three-quarter"]],
    description: "A block-print cotton kurta for work and festivals.", rating: 4.4, ratingCount: 2650,
  },
  {
    subCategory: "kids-clothing", name: "Little Sprout Dino Print Tee", brand: "Little Sprout", colour: "Green", hex: "#16a34a", variantType: "Age",
    variants: [v("2-3Y", 349, 699, 10), v("4-5Y", 349, 699, 12), v("6-7Y", 349, 699, 0)],
    highlights: ["Soft cotton", "Tag-free neck"],
    specRows: [["Fabric", "100% cotton"], ["Sleeve", "Short"]],
    description: "A friendly dinosaur tee kids love to wear.", rating: 4.6, ratingCount: 1320,
  },
  {
    subCategory: "kids-clothing", name: "Little Sprout Floral Party Dress", brand: "Little Sprout", colour: "Pink", hex: "#f9a8d4", variantType: "Age",
    variants: [v("2-3Y", 899, 1799, 4), v("4-5Y", 899, 1799, 6), v("6-7Y", 899, 1799, 5)],
    highlights: ["Twirly skirt with tulle lining", "Back zip"],
    specRows: [["Fabric", "Cotton blend"], ["Occasion", "Party"]],
    description: "A twirly party dress for birthdays and festivals.", rating: 4.6, ratingCount: 830,
  },
].map((item) => product({ ...item, category: "clothing" }));

const homeKitchen = [
  {
    subCategory: "kitchen-appliances", name: "Homeva 750W Mixer Grinder", brand: "Homeva", colour: "White", hex: "#e5e7eb",
    variants: [v("Standard", 2799, 4499, 16)],
    highlights: ["750 W motor", "3 stainless steel jars", "Overload protection"],
    specRows: [["Power", "750 W"], ["Jars", "3"], ["Warranty", "2 years"]],
    description: "A powerful mixer grinder for chutneys, batters and dry masalas.", rating: 4.2, ratingCount: 7020,
  },
  {
    subCategory: "kitchen-appliances", name: "Homeva Digital Air Fryer 4.2 L", brand: "Homeva", colour: "Black", hex: "#111827", variantType: "Colour",
    variants: [v("Black", 4999, 8999, 7), v("White", 5199, 8999, 1)],
    highlights: ["Uses up to 85% less oil", "8 preset menus", "Dishwasher-safe basket"],
    specRows: [["Capacity", "4.2 L"], ["Power", "1400 W"], ["Presets", "8"]],
    description: "Crispy snacks with very little oil, at the touch of a button.", rating: 4.4, ratingCount: 3380,
  },
  {
    subCategory: "cookware", name: "IronLeaf Non-stick Cookware Set (3 pcs)", brand: "IronLeaf", colour: "Charcoal", hex: "#374151",
    variants: [v("Standard", 1899, 3299, 13)],
    highlights: ["Frying pan, kadai and tawa", "Works on gas and induction", "PFOA-free coating"],
    specRows: [["Pieces", "3"], ["Induction", "Yes"], ["Coating", "PFOA-free non-stick"]],
    description: "Everyday non-stick cookware that works on gas and induction.", rating: 4.1, ratingCount: 2890,
  },
  {
    subCategory: "cookware", name: "IronLeaf Stainless Steel Pressure Cooker", brand: "IronLeaf", colour: "Steel", hex: "#9ca3af", variantType: "Capacity",
    variants: [v("3 L", 1499, 2199, 10), v("5 L", 1899, 2699, 6)],
    highlights: ["Tri-ply base for even heating", "Safety valve and gasket release", "Induction ready"],
    specRows: [["Material", "Stainless steel"], ["Induction", "Yes"], ["Warranty", "5 years"]],
    description: "A sturdy steel pressure cooker that lasts for years.", rating: 4.5, ratingCount: 4120,
  },
  {
    subCategory: "furniture", name: "Woodnest Study Table with Shelf", brand: "Woodnest", colour: "Walnut", hex: "#78350f", variantType: "Finish",
    variants: [v("Walnut", 5999, 9999, 4), v("Natural Oak", 6299, 9999, 2)],
    highlights: ["Engineered wood, scratch resistant", "Shelf and cable hole", "Easy to assemble"],
    specRows: [["Size", "100 × 50 × 75 cm"], ["Material", "Engineered wood"], ["Assembly", "Required (tools included)"]],
    description: "A compact study table with a shelf for books and a hole for cables.", rating: 4.2, ratingCount: 910, fastDelivery: false,
  },
  {
    subCategory: "furniture", name: "Woodnest Ergonomic Office Chair", brand: "Woodnest", colour: "Black", hex: "#111827", variantType: "Colour",
    variants: [v("Black", 7499, 12999, 5), v("Grey", 7499, 12999, 0)],
    highlights: ["Adjustable lumbar support", "Breathable mesh back", "Adjustable height and armrests"],
    specRows: [["Max load", "120 kg"], ["Back", "Mesh"], ["Warranty", "1 year"]],
    description: "A comfortable mesh chair for long hours at the desk.", rating: 4.3, ratingCount: 1680, fastDelivery: false,
  },
].map((item) => product({ ...item, category: "home-kitchen" }));

export const products = [...electronics, ...gadgets, ...clothing, ...homeKitchen];

/** A few sample reviews, attached to products by slug when seeding. */
export const reviews = [
  { slug: "zentra-x5-5g", name: "Rahul", rating: 5, title: "Great value", comment: "Smooth screen, battery easily lasts a day. Camera is good in daylight." },
  { slug: "zentra-x5-5g", name: "Meera", rating: 4, title: "Good phone, average night photos", comment: "Everything is fast. Night photos could be better, but for this price it's very good." },
  { slug: "voltix-pro-14", name: "Arjun", rating: 5, title: "Perfect for college", comment: "Light enough to carry every day and the battery really lasts." },
  { slug: "sonique-air-buds-pro", name: "Priya", rating: 4, title: "Noise cancellation works", comment: "Blocks most of the traffic noise on my commute. Fit is comfortable." },
  { slug: "sonique-air-buds-pro", name: "Karan", rating: 3, title: "Okay for calls", comment: "Music is great but people say my voice sounds far away on calls." },
  { slug: "pulse-fit-3-smartwatch", name: "Sneha", rating: 4, title: "Nice display", comment: "Bright screen and the sleep tracking is useful. Strap could be softer." },
  { slug: "homeva-digital-air-fryer-4-2-l", name: "Vikram", rating: 5, title: "Use it every day", comment: "Samosas and fries come out crispy with almost no oil. Easy to clean." },
  { slug: "cottonway-classic-crew-neck-tee", name: "Ankit", rating: 4, title: "Good quality cotton", comment: "Soft fabric and the colour stayed after many washes. Size runs true." },
];

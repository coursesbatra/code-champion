import styles from "./ProductImage.module.css";

const ICONS: Record<string, string> = {
  "t-shirts": "👕",
  shirts: "👔",
  tops: "👚",
  jeans: "👖",
  jackets: "🧥",
  dresses: "👗",
  kurtas: "🥻",
  shorts: "🩳",
};

interface ProductImageProps {
  subCategory: string;
  colourHex: string;
  alt: string;
  size?: "sm" | "md" | "lg";
}

/**
 * A drawn placeholder instead of a photo: the product's colour plus an icon for its type.
 * A real store stores image URLs (from a CDN) on the product; this keeps the project free of image hosting.
 */
export function ProductImage({ subCategory, colourHex, alt, size = "md" }: ProductImageProps) {
  return (
    <div
      className={`${styles.image} ${styles[size]}`}
      style={{ background: `linear-gradient(160deg, ${colourHex}33, ${colourHex}aa)` }}
      role="img"
      aria-label={alt}
    >
      <span className={styles.icon}>{ICONS[subCategory] ?? "🛍️"}</span>
    </div>
  );
}

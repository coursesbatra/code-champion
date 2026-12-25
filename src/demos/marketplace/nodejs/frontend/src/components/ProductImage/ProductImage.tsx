import { useCatalog } from "../../catalog/useCatalog";
import styles from "./ProductImage.module.css";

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
  const { subCategoryIcon } = useCatalog(); // each sub-category's icon comes from GET /api/catalog
  return (
    <div
      className={`${styles.image} ${styles[size]}`}
      style={{ background: `linear-gradient(160deg, ${colourHex}33, ${colourHex}aa)` }}
      role="img"
      aria-label={alt}
    >
      <span className={styles.icon}>{subCategoryIcon(subCategory)}</span>
    </div>
  );
}

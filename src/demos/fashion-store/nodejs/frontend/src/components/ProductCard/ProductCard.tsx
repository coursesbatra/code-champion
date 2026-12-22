import { Link } from "react-router-dom";
import type { Product } from "../../types/catalog";
import { PriceTag } from "../PriceTag/PriceTag";
import { ProductImage } from "../ProductImage/ProductImage";
import styles from "./ProductCard.module.css";

/** One product in a grid. The whole card links to the product page. */
export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.variants.every((variant) => variant.stock === 0);
  const ratings = product.ratingCount >= 1000 ? `${(product.ratingCount / 1000).toFixed(1)}k` : product.ratingCount;

  return (
    <Link to={`/product/${product.slug}`} className={styles.card}>
      <ProductImage subCategory={product.subCategory} colourHex={product.colour.hex} alt={`${product.name}, ${product.colour.name}`} />
      <span className={styles.rating}>
        ★ {product.rating.toFixed(1)} | {ratings}
      </span>
      <div className={styles.body}>
        <p className={styles.brand}>{product.brand}</p>
        <p className={styles.name}>{product.name}</p>
        <PriceTag price={product.price} mrp={product.mrp} />
        {soldOut && <p className={styles.soldOut}>Sold out</p>}
      </div>
    </Link>
  );
}

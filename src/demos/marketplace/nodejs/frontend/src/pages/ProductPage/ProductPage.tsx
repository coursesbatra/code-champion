import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../cart/useCart";
import { useCatalog } from "../../catalog/useCatalog";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { PriceTag } from "../../components/PriceTag/PriceTag";
import { ProductImage } from "../../components/ProductImage/ProductImage";
import { Reviews } from "../../components/Reviews/Reviews";
import { SpecsTable } from "../../components/SpecsTable/SpecsTable";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import { VariantSelector } from "../../components/VariantSelector/VariantSelector";
import { useApi } from "../../hooks/useApi";
import type { Product } from "../../types/catalog";
import styles from "./ProductPage.module.css";

export function ProductPage() {
  const { slug = "" } = useParams();
  return <ProductDetails key={slug} slug={slug} />;
}

function ProductDetails({ slug }: { slug: string }) {
  const { data: product, loading, error } = useApi<Product>(`/products/${encodeURIComponent(slug)}`);

  if (loading) return <StatusMessage>Loading product…</StatusMessage>;
  if (error || !product) {
    return (
      <StatusMessage>
        <Alert>{error || "Product not found."}</Alert>
        <Link to="/">Back to the store</Link>
      </StatusMessage>
    );
  }
  return <ProductView product={product} />;
}

/**
 * The product page:
 * - each variant ("8 GB / 128 GB", "256 GB") has its OWN price, so the price follows the selection;
 * - a product with one variant (most gadgets) has it picked already;
 * - highlights, a specs table and reviews.
 */
function ProductView({ product }: { product: Product }) {
  const { catalog, findCategory, subCategoryName } = useCatalog();
  const { items, addItem } = useCart();
  const [selected, setSelected] = useState<string | null>(product.variants.length === 1 ? product.variants[0].label : null);
  const [message, setMessage] = useState<{ kind: "error" | "added"; text: string } | null>(null);

  const variant = product.variants.find((option) => option.label === selected);
  const soldOut = product.variants.every((option) => option.stock === 0);
  const category = findCategory(product.category);
  const showSelector = product.variants.length > 1;

  function handleAdd() {
    if (!variant) {
      setMessage({ kind: "error", text: `Please select a ${product.variantType.toLowerCase()}.` });
      return;
    }
    const maxQuantity = Math.min(variant.stock, catalog.maxQuantityPerItem);
    const inCart = items.find((item) => item.productId === product.id && item.variant === variant.label)?.quantity ?? 0;
    if (inCart >= maxQuantity) {
      setMessage({ kind: "error", text: "You already have the most you can buy of this item in your cart." });
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      colourHex: product.colour.hex,
      subCategory: product.subCategory,
      variantType: product.variantType,
      variant: variant.label,
      price: variant.price, // shown in the cart; the server uses its own price when you order
      mrp: variant.mrp,
      maxQuantity,
    });
    setMessage({ kind: "added", text: "Added to your cart." });
  }

  return (
    <>
      <article className={styles.page}>
        <ProductImage size="lg" subCategory={product.subCategory} colourHex={product.colour.hex} alt={`${product.name}, ${product.colour.name}`} />

        <div className={styles.info}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to={`/shop/${product.category}`}>{category?.name}</Link> /{" "}
            <Link to={`/shop/${product.category}?subCategory=${product.subCategory}`}>{subCategoryName(product.subCategory)}</Link>
          </nav>
          <h1 className={styles.brand}>{product.name}</h1>
          <p className={styles.name}>
            by <Link to={`/shop/${product.category}?brand=${encodeURIComponent(product.brand)}`}>{product.brand}</Link>
          </p>
          <p className={styles.rating}>
            ★ {product.rating.toFixed(1)} · {product.ratingCount.toLocaleString("en-IN")} ratings
          </p>

          {/* Before a choice: the "from" price (the cheapest variant). After: that variant's price. */}
          <PriceTag price={variant?.price ?? product.price} mrp={variant?.mrp ?? product.mrp} large />
          <p className={styles.tax}>
            Inclusive of all taxes{product.fastDelivery && " · ⚡ Fast delivery in 1–2 days"}
          </p>

          {showSelector && (
            <>
              <h2 className={styles.label}>
                {product.variantType} <span>· Colour: {product.colour.name}</span>
              </h2>
              <VariantSelector
                variantType={product.variantType}
                variants={product.variants}
                selected={selected}
                onSelect={(next) => {
                  setSelected(next);
                  setMessage(null);
                }}
              />
            </>
          )}
          {variant && variant.stock > 0 && variant.stock <= 3 && <p className={styles.low}>Only {variant.stock} left in stock.</p>}

          <div className={styles.actions}>
            <Button disabled={soldOut || variant?.stock === 0} onClick={handleAdd}>
              {soldOut || variant?.stock === 0 ? "Out of stock" : "Add to cart"}
            </Button>
            {message?.kind === "added" && (
              <Link to="/cart" className={styles.goToCart}>
                Go to cart →
              </Link>
            )}
          </div>
          {message?.kind === "error" && <Alert>{message.text}</Alert>}
          {message?.kind === "added" && (
            <p className={styles.added} role="status">
              ✓ {message.text}
            </p>
          )}

          <h2 className={styles.label}>About this item</h2>
          <ul className={styles.description}>
            {product.highlights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={styles.description}>{product.description}</p>

          <h2 className={styles.label}>Specifications</h2>
          <SpecsTable specs={product.specs} />
        </div>
      </article>

      <Reviews slug={product.slug} />
    </>
  );
}

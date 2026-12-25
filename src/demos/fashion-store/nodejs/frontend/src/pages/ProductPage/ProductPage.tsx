import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../cart/useCart";
import { useCatalog } from "../../catalog/useCatalog";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { PriceTag } from "../../components/PriceTag/PriceTag";
import { ProductImage } from "../../components/ProductImage/ProductImage";
import { StatusMessage } from "../../components/StatusMessage/StatusMessage";
import { VariantSelector } from "../../components/VariantSelector/VariantSelector";
import { useApi } from "../../hooks/useApi";
import type { Product } from "../../types/catalog";
import styles from "./ProductPage.module.css";

/** key={slug}: opening another product starts with a fresh page (no size left selected). */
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
        <Link to="/">Back to the shop</Link>
      </StatusMessage>
    );
  }
  return <ProductView product={product} />;
}

function ProductView({ product }: { product: Product }) {
  const { catalog, findCategory, subCategoryName } = useCatalog();
  const { items, addItem } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "added"; text: string } | null>(null);

  const stock = product.variants.find((variant) => variant.label === size)?.stock ?? 0;
  const soldOut = product.variants.every((variant) => variant.stock === 0);
  const category = findCategory(product.category);

  function handleAdd() {
    if (!size) {
      setMessage({ kind: "error", text: "Please select a size." });
      return;
    }
    const maxQuantity = Math.min(stock, catalog.maxQuantityPerItem);
    const inBag = items.find((item) => item.productId === product.id && item.variant === size)?.quantity ?? 0;
    if (inBag >= maxQuantity) {
      setMessage({ kind: "error", text: `You already have the most you can buy of size ${size} in your bag.` });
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
      variant: size,
      price: product.price,
      mrp: product.mrp,
      maxQuantity,
    });
    setMessage({ kind: "added", text: `Added size ${size} to your bag.` });
  }

  return (
    <article className={styles.page}>
      <ProductImage size="lg" subCategory={product.subCategory} colourHex={product.colour.hex} alt={`${product.name}, ${product.colour.name}`} />

      <div className={styles.info}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <Link to={`/shop/${product.category}`}>{category?.name}</Link> /{" "}
          <Link to={`/shop/${product.category}?subCategory=${product.subCategory}`}>{subCategoryName(product.subCategory)}</Link>
        </nav>
        <h1 className={styles.brand}>{product.brand}</h1>
        <p className={styles.name}>{product.name}</p>
        <p className={styles.rating}>
          ★ {product.rating.toFixed(1)} · {product.ratingCount.toLocaleString("en-IN")} ratings
        </p>

        <PriceTag price={product.price} mrp={product.mrp} large />
        <p className={styles.tax}>Inclusive of all taxes</p>

        <h2 className={styles.label}>
          Select size <span>· Colour: {product.colour.name}</span>
        </h2>
        <VariantSelector
          variantType={product.variantType}
          variants={product.variants}
          selected={size}
          onSelect={(next) => {
            setSize(next);
            setMessage(null);
          }}
        />
        {size && stock > 0 && stock <= 3 && <p className={styles.low}>Hurry! Only {stock} left in size {size}.</p>}

        <div className={styles.actions}>
          <Button disabled={soldOut} onClick={handleAdd}>
            {soldOut ? "Sold out" : "Add to bag"}
          </Button>
          {message?.kind === "added" && (
            <Link to="/bag" className={styles.goToBag}>
              Go to bag →
            </Link>
          )}
        </div>
        {message?.kind === "error" && <Alert>{message.text}</Alert>}
        {message?.kind === "added" && (
          <p className={styles.added} role="status">
            ✓ {message.text}
          </p>
        )}

        <h2 className={styles.label}>Product details</h2>
        <p className={styles.description}>{product.description}</p>
      </div>
    </article>
  );
}

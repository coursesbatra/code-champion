import { useMemo, type ReactNode } from "react";
import { Alert } from "../components/Alert/Alert";
import { StatusMessage } from "../components/StatusMessage/StatusMessage";
import { useApi } from "../hooks/useApi";
import type { Catalog } from "../types/catalog";
import { CatalogContext, type CatalogContextValue } from "./CatalogContext";

/**
 * Loads GET /api/catalog once. The server is the single source of truth for categories,
 * icons and delivery rules, so the frontend never hard-codes them.
 */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const { data, error } = useApi<Catalog>("/catalog");

  const value = useMemo<CatalogContextValue | null>(() => {
    if (!data) return null;
    const subCategories = new Map(data.categories.flatMap((c) => c.subCategories.map((s) => [s.id, s] as const)));
    return {
      catalog: data,
      findCategory: (id) => data.categories.find((category) => category.id === id),
      subCategoryName: (id) => subCategories.get(id)?.name ?? id,
      subCategoryIcon: (id) => subCategories.get(id)?.icon ?? "🛍️",
    };
  }, [data]);

  if (error) {
    return (
      <StatusMessage>
        <Alert>{error}</Alert>
      </StatusMessage>
    );
  }
  if (!value) return <StatusMessage>Opening the store…</StatusMessage>;

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

import { createContext } from "react";
import type { Catalog, Category } from "../types/catalog";

export interface CatalogContextValue {
  catalog: Catalog;
  findCategory: (id: string | undefined) => Category | undefined;
  subCategoryName: (id: string) => string;
  subCategoryIcon: (id: string) => string;
}

export const CatalogContext = createContext<CatalogContextValue | null>(null);

import { useContext } from "react";
import { CatalogContext } from "./CatalogContext";

/** Store info, categories and delivery rules, from any component inside <CatalogProvider>. */
export function useCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside <CatalogProvider>.");
  return catalog;
}

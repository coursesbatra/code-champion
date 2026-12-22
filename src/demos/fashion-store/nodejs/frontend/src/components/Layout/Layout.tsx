import { Outlet, ScrollRestoration } from "react-router-dom";
import { useCatalog } from "../../catalog/useCatalog";
import { Header } from "../Header/Header";
import styles from "./Layout.module.css";

/** The frame around every page. ScrollRestoration starts each new page at the top. */
export function Layout() {
  const { catalog } = useCatalog();
  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        {catalog.store.name} is a sample store for learning. Payment is cash on delivery; no real orders are shipped.
      </footer>
      <ScrollRestoration />
    </div>
  );
}

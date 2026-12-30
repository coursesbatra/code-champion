import { Outlet, ScrollRestoration } from "react-router-dom";
import { Header } from "../../components/Header";
import { MainNav } from "../../components/MainNav";
import { ScrollToTop } from "../../components/ScrollToTop";
import styles from "./RootLayout.module.css";

/** Header + menu bar + page content. Every route renders inside <Outlet />. */
export function RootLayout() {
  return (
    <>
      <Header />
      <MainNav />
      <main className={styles.main}>
        <Outlet />
      </main>
      <ScrollToTop />
      {/* Scrolls to the top on every new page, like a normal website */}
      <ScrollRestoration />
    </>
  );
}

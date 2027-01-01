import { Link, useLocation } from "react-router-dom";
import { findCatalogLanguage } from "../../data/catalog";
import { cx } from "../../utils/cx";
import styles from "./MainNav.module.css";

const ITEMS = [
  { to: "/", icon: "📚", label: "Projects" },
  { to: "/project-ideas", icon: "💡", label: "Project ideas" },
  { to: "/setup", icon: "⚙️", label: "Setup" },
  { to: "/standards", icon: "📐", label: "Standards" },
  { to: "/oops", icon: "🧩", label: "OOP" },
  { to: "/status-code", icon: "📘", label: "Status codes" },
  { to: "/skill-files", icon: "🤖", label: "SKILL Files" },
];

/** The menu bar under the header, on every page. "Projects" covers the catalog (/javascript/react) and the lessons (/learn/…). */
export function MainNav() {
  const section = useLocation().pathname.split("/")[1];
  const activePath = !section || section === "learn" || findCatalogLanguage(section) ? "/" : `/${section}`;

  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {ITEMS.map(({ to, icon, label }) => {
          const active = to === activePath;
          return (
            <li key={to}>
              <Link to={to} className={cx(styles.link, active && styles.active)} aria-current={active ? "page" : undefined}>
                <span aria-hidden>{icon}</span> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

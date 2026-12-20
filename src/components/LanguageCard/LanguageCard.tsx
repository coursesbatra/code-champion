import type { CSSProperties } from "react";
import { NavLink } from "react-router-dom";
import { countProjects, type CatalogLanguage } from "../../data/catalog";
import { cx } from "../../utils/cx";
import styles from "./LanguageCard.module.css";

/** A language you can select. Active when "/:languageId" (or one of its stacks) is open. */
export function LanguageCard({ language }: { language: CatalogLanguage }) {
  const { total, ready } = countProjects(language.id);

  return (
    <NavLink
      to={`/${language.id}`}
      preventScrollReset
      className={({ isActive }) => cx(styles.card, isActive && styles.active)}
      style={{ "--accent": language.color } as CSSProperties}
    >
      <img src={language.logo} alt={`${language.name} logo`} width={40} height={40} />
      <div className={styles.body}>
        <h3>{language.name}</h3>
        <p title={language.tagline}>{language.tagline}</p>
        <span className={styles.label}>
          {total} project{total === 1 ? "" : "s"} · {ready} ready
        </span>
      </div>
    </NavLink>
  );
}

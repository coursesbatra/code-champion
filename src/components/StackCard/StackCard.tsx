import { NavLink } from "react-router-dom";
import { stackName, type Stack } from "../../data/catalog";
import { cx } from "../../utils/cx";
import styles from "./StackCard.module.css";

/** A frontend + backend combination. Active when "/:languageId/:stackId" is open. */
export function StackCard({ stack }: { stack: Stack }) {
  return (
    <NavLink
      to={`/${stack.languageId}/${stack.id}`}
      preventScrollReset
      className={({ isActive }) => cx(styles.card, isActive && styles.active)}
    >
      <div className={styles.logos}>
        <img src={stack.frontend.logo} alt={stack.frontend.name} width={36} height={36} />
        {stack.backend && (
          <>
            <span className={styles.plus} aria-hidden>
              +
            </span>
            <img src={stack.backend.logo} alt={stack.backend.name} width={36} height={36} />
          </>
        )}
      </div>

      <h3>{stackName(stack)}</h3>
      <p>{stack.description}</p>
    </NavLink>
  );
}

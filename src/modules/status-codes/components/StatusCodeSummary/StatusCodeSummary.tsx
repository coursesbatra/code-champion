import { httpStatusCodes } from "../../data/httpStatusCodes";
import { cx } from "../../../../utils/cx";
import { ButtonLink } from "../../../../components/ui/Button";
import styles from "./StatusCodeSummary.module.css";

/** Compact list of the status codes one API returns, with a link to the full reference page. */
export function StatusCodeSummary({ codes }: { codes: number[] }) {
  const used = httpStatusCodes.filter((status) => codes.includes(status.code));

  return (
    <div className={styles.summary}>
      <ul className={styles.list}>
        {used.map((status) => (
          <li key={status.code} className={cx(styles.chip, styles[status.group])} title={status.meaning}>
            <span className={styles.code}>{status.code}</span>
            {status.name}
          </li>
        ))}
      </ul>
      <ButtonLink to="/status-code" variant="secondary" size="sm">
        See all status codes →
      </ButtonLink>
    </div>
  );
}

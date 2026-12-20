import type { ReactNode } from "react";
import { cx } from "../../../utils/cx";
import styles from "./DataTable.module.css";

interface DataTableProps {
  headers: string[];
  rows: ReactNode[][];
  /** Grid lines on every cell, and only as wide as the content (instead of full width). */
  fit?: boolean;
}

export function DataTable({ headers, rows, fit = false }: DataTableProps) {
  return (
    <div className={cx(styles.wrapper, fit && styles.fit)}>
      <table className={styles.table}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

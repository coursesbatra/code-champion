import type { Product } from "../../types/catalog";
import styles from "./SpecsTable.module.css";

/** "Display | 6.5 inch AMOLED": the product's specifications as a two-column table. */
export function SpecsTable({ specs }: { specs: Product["specs"] }) {
  if (specs.length === 0) return null;
  return (
    <table className={styles.table}>
      <tbody>
        {specs.map((spec) => (
          <tr key={spec.name}>
            <th scope="row">{spec.name}</th>
            <td>{spec.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

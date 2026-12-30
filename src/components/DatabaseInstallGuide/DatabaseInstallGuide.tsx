import type { DatabaseInstall } from "../../types/lesson";
import { InstallSteps } from "../InstallSteps";
import { DataTable } from "../ui/DataTable";
import styles from "./DatabaseInstallGuide.module.css";

/** Different ways to install the lesson's database: one collapsible card per way, all closed at first. */
export function DatabaseInstallGuide({ guide }: { guide: DatabaseInstall }) {
  return (
    <>
      <h3>{guide.title}</h3>
      <p>{guide.intro}</p>

      {guide.options.map((option) => (
        <details key={option.name} className={styles.option}>
          <summary className={styles.summary}>
            <span className={styles.name}>{option.name}</span>
            <span className={styles.bestFor}>{option.bestFor}</span>
          </summary>
          <InstallSteps steps={option.steps} />
        </details>
      ))}

      <h4>If something goes wrong</h4>
      <DataTable headers={["Problem", "Fix"]} rows={guide.troubleshooting.map((item) => [item.problem, item.fix])} />
    </>
  );
}

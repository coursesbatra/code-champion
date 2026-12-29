import { NavLink, useParams } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { InstallSteps } from "../../../../components/InstallSteps";
import { Card } from "../../../../components/ui/Card";
import { DataTable } from "../../../../components/ui/DataTable";
import { Note } from "../../../../components/ui/Note";
import { NotFoundPage } from "../../../../pages/NotFoundPage";
import { cx } from "../../../../utils/cx";
import { findSetupGuide, setupGuides } from "../../data";
import styles from "./SetupGuidePage.module.css";

const tabClass = ({ isActive }: { isActive: boolean }) => cx(styles.tab, isActive && styles.active);

/** Route "/setup/:guideId": one tab per guide, with the steps of the selected one below. */
export function SetupGuidePage() {
  const { guideId } = useParams();
  const guide = findSetupGuide(guideId);
  if (!guide) return <NotFoundPage />;
  const { explore } = guide;

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Setup" }]} />

      <header className={styles.header}>
        <h1>Database setup</h1>
        <p>Pick your database and how you want to run it. You only need one guide per database.</p>
      </header>

      <nav className={styles.tabs} aria-label="Set-up guides">
        {setupGuides.map((item) => (
          <NavLink key={item.id} to={`/setup/${item.id}`} preventScrollReset className={tabClass}>
            <span aria-hidden>{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <Card padding="lg">
        <h2 className={styles.title}>{guide.name} setup</h2>
        <p className={styles.bestFor}>{guide.bestFor}</p>
        <p>{guide.intro}</p>
        {guide.note && <Note icon="💡">{guide.note}</Note>}

        <h3>Set it up</h3>
        <InstallSteps steps={guide.steps} />

        <h3>Your connection details</h3>
        <DataTable headers={["Setting", "Value"]} rows={guide.connection.map(([name, value]) => [name, <code>{value}</code>])} />

        <h3>See and query your data</h3>
        <p>{explore.intro}</p>
        {explore.options.map((option) => (
          <section key={option.name} className={styles.option}>
            <h4 className={styles.optionTitle}>{option.name}</h4>
            <InstallSteps steps={option.steps} />
          </section>
        ))}

        <h3>Useful queries</h3>
        <DataTable
          headers={explore.queryHeaders}
          rows={explore.queries.map(([goal, ...queries]) => [goal, ...queries.map((query) => <code>{query}</code>)])}
        />

        <h3>Good to know</h3>
        <ul>
          {explore.goodToKnow.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h3>If something goes wrong</h3>
        <DataTable headers={["Problem", "Fix"]} rows={guide.troubleshooting.map((item) => [item.problem, item.fix])} />
      </Card>
    </>
  );
}

import type { CSSProperties } from "react";
import { useParams } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Card } from "../../../../components/ui/Card";
import { DataTable } from "../../../../components/ui/DataTable";
import { NotFoundPage } from "../../../../pages/NotFoundPage";
import { RuleCard } from "../../components/RuleCard";
import { StandardLogo } from "../../components/StandardLogo";
import { findStandard } from "../../data";
import styles from "./StandardDetailPage.module.css";

const toAnchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Route "/standards/:standardId": every rule of one standard. */
export function StandardDetailPage() {
  const { standardId } = useParams();
  const standard = findStandard(standardId);
  if (!standard) return <NotFoundPage />;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Languages", to: "/" },
          { label: "Coding standards", to: "/standards" },
          { label: standard.name },
        ]}
      />

      <Card padding="lg" className={styles.page} style={{ "--accent": standard.color } as CSSProperties}>
        <header className={styles.header}>
          <StandardLogo logo={standard.logo} name={standard.name} size={64} />
          <div>
            <span className={styles.kind}>{standard.kind === "language" ? "Language" : "Platform"}</span>
            <h1>{standard.name}</h1>
            <p>{standard.tagline}</p>
          </div>
        </header>

        <nav className={styles.toc} aria-label="Topics">
          {standard.sections.map((section) => (
            <a key={section.title} href={`#${toAnchor(section.title)}`}>
              {section.title}
            </a>
          ))}
          <a href="#tools">Tools</a>
        </nav>

        {standard.sections.map((section) => (
          <section key={section.title} id={toAnchor(section.title)} className={styles.section}>
            <h2>{section.title}</h2>
            <div className={styles.rules}>
              {section.rules.map((rule, index) => (
                <RuleCard key={rule.title} rule={rule} number={index + 1} />
              ))}
            </div>
          </section>
        ))}

        <section id="tools" className={styles.section}>
          <h2>Tools that check these rules for you</h2>
          <DataTable
            headers={["Tool", "What it does"]}
            rows={standard.tools.map((tool) => [
              tool.link ? (
                <a href={tool.link} target="_blank" rel="noreferrer">
                  {tool.name}
                </a>
              ) : (
                tool.name
              ),
              tool.purpose,
            ])}
          />
        </section>
      </Card>
    </>
  );
}

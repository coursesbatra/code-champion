import type { Lesson } from "../../../types/lesson";
import { HldDiagram } from "../../HldDiagram";
import { ServiceMap } from "../../ServiceMap";
import { Badge } from "../../ui/Badge";
import { Lead } from "../../ui/Lead";
import styles from "./HldSection.module.css";

export function HldSection({ lesson }: { lesson: Lesson }) {
  const { intro, serviceMap, layersTitle = "High-level design", layers, scenarios } = lesson.hld;

  return (
    <>
      <Lead>{intro}</Lead>

      {serviceMap && (
        <>
          <h3>Separate apps, one page</h3>
          <ServiceMap {...serviceMap} />
        </>
      )}

      <h3>{layersTitle}</h3>
      <HldDiagram layers={layers} />

      <h3>Scenarios</h3>
      <div className={styles.grid}>
        {scenarios.map((scenario, index) => (
          <div key={scenario.title} className={styles.scenario}>
            <Badge>Scenario {index + 1}</Badge>
            <h4>{scenario.title}</h4>
            <p>
              <b>Given:</b> {scenario.given}
            </p>
            <p>
              <b>When:</b>
            </p>
            <ol>
              {scenario.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              <b>Then:</b> {scenario.result}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

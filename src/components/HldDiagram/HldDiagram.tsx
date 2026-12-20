import type { Lesson } from "../../types/lesson";
import styles from "./HldDiagram.module.css";

interface HldDiagramProps {
  layers: Lesson["hld"]["layers"];
}

/** Stacked layers with arrows: the high-level design at a glance. */
export function HldDiagram({ layers }: HldDiagramProps) {
  return (
    <div className={styles.diagram}>
      {layers.map((layer, index) => (
        <div key={layer.name} className={styles.row}>
          <div className={styles.layer} style={{ animationDelay: `${index * 0.15}s` }}>
            <div className={styles.name}>{layer.name}</div>
            <div className={styles.items}>
              {layer.items.map((item) => (
                <code key={item}>{item}</code>
              ))}
            </div>
            <p>{layer.description}</p>
          </div>
          {index < layers.length - 1 && (
            <div className={styles.arrow} aria-hidden>
              ⇅
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

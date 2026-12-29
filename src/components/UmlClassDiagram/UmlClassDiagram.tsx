import { useId, useState } from "react";
import type { UmlClass, UmlGroup, UmlRelation } from "../../types/lesson";
import { cx } from "../../utils/cx";
import { svgId } from "../../utils/svgId";
import { labelWidth, layoutClasses, routeRelation } from "./layout";
import { DiagramViewport } from "../DiagramViewport";
import styles from "./UmlClassDiagram.module.css";

interface UmlClassDiagramProps {
  classes: UmlClass[];
  relations: UmlRelation[];
  groups?: UmlGroup[];
}

/** A UML class diagram drawn with SVG. Hover a class to highlight its relations. */
export function UmlClassDiagram({ classes, relations, groups }: UmlClassDiagramProps) {
  const ids = useId();
  const [hovered, setHovered] = useState<string | null>(null);
  const layout = layoutClasses(classes, relations, groups);
  const openArrow = svgId(ids, "open");
  const triangle = svgId(ids, "triangle");

  const routed = relations.flatMap((relation) => {
    const from = layout.boxes.get(relation.from);
    const to = layout.boxes.get(relation.to);
    return from && to ? [{ relation, path: routeRelation(from, to) }] : [];
  });
  const usedKinds = new Set(relations.map((relation) => relation.kind));

  const isRelated = (relation: UmlRelation) =>
    hovered === null || relation.from === hovered || relation.to === hovered;

  return (
    <div className={styles.wrapper}>
      <DiagramViewport label="UML class diagram" initialScale={1}>
        <svg
          className={styles.svg}
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label="UML class diagram"
        >
          <defs>
            <marker id={openArrow} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M1,1 L11,6 L1,11" className={styles.markerOpen} />
            </marker>
            <marker id={triangle} viewBox="0 0 14 14" refX="13" refY="7" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M1,1 L13,7 L1,13 Z" className={styles.markerTriangle} />
            </marker>
          </defs>

          {layout.frames.map((frame) => (
            <g key={frame.name}>
              <rect x={frame.x} y={frame.y} width={frame.width} height={frame.height} rx={10} className={styles.group} />
              <text x={frame.x + 14} y={frame.y + 24} className={styles.groupName}>
                {frame.name}
              </text>
            </g>
          ))}

          {/* Lines first, boxes on top of them, labels last so nothing ever hides a label. */}
          {routed.map(({ relation, path }) => (
            <path
              key={`${relation.from}-${relation.to}`}
              d={path.d}
              className={cx(
                relation.kind === "has" ? styles.solid : styles.dashed,
                styles.relation,
                !isRelated(relation) && styles.faded,
                hovered && isRelated(relation) && styles.highlight,
              )}
              markerEnd={`url(#${relation.kind === "realizes" ? triangle : openArrow})`}
            />
          ))}

          {[...layout.boxes.values()].map((box, index) => {
            const { item } = box;
            const textX = box.x + layout.padX;
            return (
              <g
                key={item.id}
                className={cx(styles.box, hovered === item.id && styles.boxActive)}
                style={{ animationDelay: `${index * 0.06}s` }}
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <rect x={box.x} y={box.y} width={box.width} height={box.height} rx={6} className={styles.body} />
                <path
                  d={`M${box.x},${box.y + box.headerBottom} V${box.y + 6} q0,-6 6,-6 H${box.x + box.width - 6} q6,0 6,6 V${box.y + box.headerBottom} Z`}
                  className={styles.header}
                />
                {item.stereotype && (
                  <text x={box.x + box.width / 2} y={box.y + 15} textAnchor="middle" className={styles.stereotype}>
                    «{item.stereotype}»
                  </text>
                )}
                <text
                  x={box.x + box.width / 2}
                  y={box.y + box.headerBottom - 9}
                  textAnchor="middle"
                  className={styles.name}
                >
                  {item.name}
                </text>

                <line x1={box.x} x2={box.x + box.width} y1={box.y + box.headerBottom} y2={box.y + box.headerBottom} className={styles.divider} />
                {item.attributes.map((attribute, line) => (
                  <text key={attribute} x={textX} y={box.y + box.headerBottom + 17 + line * layout.lineHeight} className={styles.member}>
                    {attribute}
                  </text>
                ))}

                <line x1={box.x} x2={box.x + box.width} y1={box.y + box.attributesBottom} y2={box.y + box.attributesBottom} className={styles.divider} />
                {item.methods.map((method, line) => (
                  <text key={method} x={textX} y={box.y + box.attributesBottom + 17 + line * layout.lineHeight} className={styles.member}>
                    {method}
                  </text>
                ))}
              </g>
            );
          })}
          {routed.map(({ relation, path }) =>
            relation.label ? (
              <g
                key={`label-${relation.from}-${relation.to}`}
                className={cx(styles.relation, !isRelated(relation) && styles.faded)}
              >
                <rect
                  x={path.labelX - labelWidth(relation.label) / 2}
                  y={path.labelY - 9}
                  width={labelWidth(relation.label)}
                  height={18}
                  rx={4}
                  className={styles.labelBg}
                />
                <text x={path.labelX} y={path.labelY + 4} textAnchor="middle" className={styles.label}>
                  {relation.label}
                </text>
              </g>
            ) : null,
          )}
        </svg>
      </DiagramViewport>

      <ul className={styles.legend} aria-label="Legend">
        {usedKinds.has("uses") && (
          <li>
            <svg width="44" height="12" aria-hidden>
              <line x1="2" y1="6" x2="40" y2="6" className={styles.dashed} />
              <path d="M33,1 L41,6 L33,11" className={styles.markerOpen} />
            </svg>
            uses (dependency: calls or imports)
          </li>
        )}
        {usedKinds.has("has") && (
          <li>
            <svg width="44" height="12" aria-hidden>
              <line x1="2" y1="6" x2="40" y2="6" className={styles.solid} />
              <path d="M33,1 L41,6 L33,11" className={styles.markerOpen} />
            </svg>
            has (association: keeps a reference)
          </li>
        )}
        {usedKinds.has("realizes") && (
          <li>
            <svg width="44" height="12" aria-hidden>
              <line x1="2" y1="6" x2="31" y2="6" className={styles.dashed} />
              <path d="M31,1 L41,6 L31,11 Z" className={styles.markerTriangle} />
            </svg>
            realizes (implements / maps to)
          </li>
        )}
        <li>
          <code>+</code> public · <code>-</code> private · hover a class to highlight its links
        </li>
      </ul>
    </div>
  );
}

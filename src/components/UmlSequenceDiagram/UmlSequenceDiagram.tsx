import { useId, useState } from "react";
import type { UmlSequence } from "../../types/lesson";
import { svgId } from "../../utils/svgId";
import { Button } from "../ui/Button";
import {
  FIRST_MESSAGE_Y,
  HEAD_HEIGHT,
  MESSAGE_GAP,
  SELF_HEIGHT,
  layoutSequence,
  numberedLabel,
} from "./layout";
import { DiagramViewport } from "../DiagramViewport";
import styles from "./UmlSequenceDiagram.module.css";

interface UmlSequenceDiagramProps {
  sequences: UmlSequence[];
}

const MARGIN_TOP = 8;

/** UML sequence diagrams drawn with SVG. Messages appear one by one when a scenario opens. */
export function UmlSequenceDiagram({ sequences }: UmlSequenceDiagramProps) {
  const ids = useId();
  const [selected, setSelected] = useState(0);
  const sequence = sequences[selected];
  const layout = layoutSequence(sequence);
  const callArrow = svgId(ids, "call");
  const replyArrow = svgId(ids, "reply");
  const lifelineEnd = layout.height - 12;

  // The scenario tabs: above the diagram, and repeated inside it in fullscreen.
  const tabs =
    sequences.length > 1 ? (
      <div className={styles.tabs} role="tablist">
        {sequences.map((item, index) => (
          <Button
            key={item.name}
            role="tab"
            aria-selected={index === selected}
            variant={index === selected ? "primary" : "secondary"}
            size="sm"
            onClick={() => setSelected(index)}
          >
            {item.name}
          </Button>
        ))}
      </div>
    ) : null;

  return (
    <div className={styles.wrapper}>
      {tabs && <div className={styles.toolbar}>{tabs}</div>}

      <DiagramViewport label={`UML sequence diagram: ${sequence.name}`} initialScale={1} fullscreenHeader={tabs}>
        {/* key restarts the message animation when the tab changes */}
        <svg
          key={selected}
          className={styles.svg}
          width={layout.width}
          height={layout.height + MARGIN_TOP}
          viewBox={`0 ${-MARGIN_TOP} ${layout.width} ${layout.height + MARGIN_TOP}`}
          role="img"
          aria-label={`UML sequence diagram: ${sequence.name}`}
        >
          <defs>
            <marker id={callArrow} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" className={styles.callHead} />
            </marker>
            <marker id={replyArrow} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0,0 L10,5 L0,10" className={styles.replyHead} />
            </marker>
          </defs>

          {sequence.participants.map((participant) => {
            const x = layout.x.get(participant.id) ?? 0;
            const width = layout.headWidth.get(participant.id) ?? 0;
            return (
              <g key={participant.id}>
                <line x1={x} x2={x} y1={HEAD_HEIGHT} y2={lifelineEnd} className={styles.lifeline} />
                <rect x={x - width / 2} y={0} width={width} height={HEAD_HEIGHT} rx={6} className={styles.head} />
                <text x={x} y={HEAD_HEIGHT / 2 + 5} textAnchor="middle" className={styles.headText}>
                  {participant.label}
                </text>
              </g>
            );
          })}

          {sequence.messages.map((message, index) => {
            const fromX = layout.x.get(message.from) ?? 0;
            const toX = layout.x.get(message.to) ?? 0;
            const y = FIRST_MESSAGE_Y + index * MESSAGE_GAP;
            const label = numberedLabel(index, message.label);
            const lineClass = message.reply ? styles.reply : styles.call;
            const marker = `url(#${message.reply ? replyArrow : callArrow})`;

            return (
              <g key={index} className={styles.message} style={{ animationDelay: `${index * 0.4}s` }}>
                {fromX === toX ? (
                  <>
                    <path
                      d={`M${fromX},${y - SELF_HEIGHT} h30 v${SELF_HEIGHT} h-30`}
                      className={lineClass}
                      markerEnd={marker}
                    />
                    <text x={fromX + 38} y={y - SELF_HEIGHT / 2 + 4} className={styles.label}>
                      {label}
                    </text>
                  </>
                ) : (
                  <>
                    <line x1={fromX} x2={toX} y1={y} y2={y} className={lineClass} markerEnd={marker} />
                    <text x={(fromX + toX) / 2} y={y - 7} textAnchor="middle" className={styles.label}>
                      {label}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </DiagramViewport>

      <p className={styles.legend}>
        <span>── ▶ call (request)</span>
        <span>- - &gt; return (response)</span>
        <span>Read top to bottom: that's the order things happen.</span>
      </p>
    </div>
  );
}

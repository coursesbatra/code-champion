import { useEffect, useState } from "react";
import type { Flow, FlowNode } from "../../types/lesson";
import { cx } from "../../utils/cx";
import { Button } from "../ui/Button";
import styles from "./FlowAnimation.module.css";

interface FlowAnimationProps {
  nodes: FlowNode[];
  flows: Flow[];
}

const WIDTH = 820;
const HEIGHT = 170;
const NODE_Y = 85;
const MAX_NODE_W = 128;
const NODE_GAP = 12;
const NODE_H = 72;
const STEP_MS = 2600;
const CHAR_W = 7.4; // average width of one 13px bold character
const LABEL_PADDING = 12;

/**
 * Splits a label into at most two lines that fit a box of the given width.
 * "Cart (Context + localStorage)" → ["Cart (Context +", "localStorage)"].
 */
function wrapLabel(label: string, boxWidth: number): string[] {
  const maxChars = Math.max(4, Math.floor((boxWidth - LABEL_PADDING) / CHAR_W));
  if (label.length <= maxChars) return [label];
  const lines: string[] = [];
  let line = "";
  for (const word of label.split(" ")) {
    if (line && (line + " " + word).length > maxChars && lines.length === 0) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  lines.push(line);
  return lines;
}

/** A GIF-style animation: a packet travels between boxes, step by step. The current step is highlighted in the list below. */
export function FlowAnimation({ nodes, flows }: FlowAnimationProps) {
  const [flowIndex, setFlowIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const flow = flows[flowIndex];
  const step = flow.steps[stepIndex];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setStepIndex((index) => (index + 1) % flow.steps.length);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, stepIndex, flow.steps.length]);

  // Boxes get narrower when there are many of them, so they never overlap.
  const nodeW = Math.min(MAX_NODE_W, (WIDTH - (nodes.length - 1) * NODE_GAP) / nodes.length);
  const gap = (WIDTH - nodeW) / Math.max(nodes.length - 1, 1);
  const centerX = (id: string) => nodeW / 2 + nodes.findIndex((node) => node.id === id) * gap;
  const maxLineWidth = nodeW - LABEL_PADDING;

  const fromX = centerX(step.from);
  const toX = centerX(step.to);
  const forward = toX > fromX;
  // Forward steps arc above the boxes, backward steps arc below.
  const edgeY = forward ? NODE_Y - NODE_H / 2 : NODE_Y + NODE_H / 2;
  // Control point sits past the edge so the arc peaks just inside the drawing area.
  const curveY = forward ? -36 : HEIGHT + 36;
  const path = `M ${fromX} ${edgeY} Q ${(fromX + toX) / 2} ${curveY} ${toX} ${edgeY}`;

  function selectFlow(index: number) {
    setFlowIndex(index);
    setStepIndex(0);
    setPlaying(true);
  }

  function goTo(index: number) {
    setPlaying(false);
    setStepIndex((index + flow.steps.length) % flow.steps.length);
  }

  return (
    <div className={styles.flow}>
      <div className={styles.tabs} role="tablist">
        {flows.map((item, index) => (
          <Button
            key={item.name}
            role="tab"
            aria-selected={index === flowIndex}
            variant={index === flowIndex ? "primary" : "secondary"}
            onClick={() => selectFlow(index)}
          >
            {item.name}
          </Button>
        ))}
      </div>

      {/* On narrow screens the drawing keeps a readable size and scrolls sideways. */}
      <div className={styles.canvas}>
        {/* key restarts the SVG animation timeline on every step */}
        <svg key={`${flowIndex}-${stepIndex}`} className={styles.svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={step.label}>
          <defs>
            <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" className={styles.arrowHead} />
            </marker>
          </defs>

          <path d={path} className={styles.path} markerEnd="url(#flow-arrow)" />

          {nodes.map((node) => {
            const x = centerX(node.id) - nodeW / 2;
            const active = node.id === step.from || node.id === step.to;
            return (
              <g key={node.id} className={cx(styles.node, active && styles.nodeActive)}>
                <rect x={x} y={NODE_Y - NODE_H / 2} width={nodeW} height={NODE_H} rx={12} />
                <text x={x + nodeW / 2} y={NODE_Y - 8} textAnchor="middle" className={styles.icon}>
                  {node.icon}
                </text>
                <text x={x + nodeW / 2} textAnchor="middle" className={styles.label}>
                  {wrapLabel(node.label, nodeW).map((line, index, lines) => (
                    <tspan
                      key={index}
                      x={x + nodeW / 2}
                      y={NODE_Y + (lines.length === 1 ? 20 : 13 + index * 15)}
                      // A single word that is still too long is squeezed to fit the box.
                      {...(line.length * CHAR_W > maxLineWidth && {
                        textLength: maxLineWidth,
                        lengthAdjust: "spacingAndGlyphs",
                      })}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}

          <circle r={9} className={styles.packet}>
            <animateMotion dur="1.4s" fill="freeze" path={path} calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1" />
          </circle>
        </svg>
      </div>

      <div className={styles.controls}>
        <Button variant="secondary" onClick={() => goTo(stepIndex - 1)} aria-label="Previous step">
          ◀ Prev
        </Button>
        <Button onClick={() => setPlaying((value) => !value)}>{playing ? "⏸ Pause" : "▶ Play"}</Button>
        <Button variant="secondary" onClick={() => goTo(stepIndex + 1)} aria-label="Next step">
          Next ▶
        </Button>
      </div>

      <ol className={styles.steps}>
        {flow.steps.map((item, index) => (
          <li key={index} className={cx(index === stepIndex && styles.current)}>
            <button type="button" className={styles.stepButton} onClick={() => goTo(index)}>
              {item.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

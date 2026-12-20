import type { UmlSequence } from "../../types/lesson";

const LABEL_CHAR_WIDTH = 7;
const HEAD_CHAR_WIDTH = 8.2;
const MIN_GAP = 150;
const SELF_LOOP = 34;
const MARGIN = 16;

export const HEAD_HEIGHT = 38;
export const FIRST_MESSAGE_Y = HEAD_HEIGHT + 44;
export const MESSAGE_GAP = 46;
export const SELF_HEIGHT = 18;

export interface SequenceLayout {
  /** x of each participant's lifeline. */
  x: Map<string, number>;
  headWidth: Map<string, number>;
  width: number;
  height: number;
}

export function numberedLabel(index: number, label: string) {
  return `${index + 1}. ${label}`;
}

/**
 * Places lifelines left → right. Each gap grows until every message label between two
 * lifelines fits above its arrow (self-calls need room on the right of their lifeline).
 */
export function layoutSequence({ participants, messages }: UmlSequence): SequenceLayout {
  const index = new Map(participants.map((p, i) => [p.id, i]));
  const headWidths = participants.map((p) => p.label.length * HEAD_CHAR_WIDTH + 28);

  // gaps[i] = distance between lifeline i and lifeline i + 1
  const gaps = participants.slice(1).map((_, i) => Math.max(MIN_GAP, (headWidths[i] + headWidths[i + 1]) / 2 + 24));
  let rightExtra = 0;

  messages.forEach((message, messageIndex) => {
    const a = index.get(message.from) ?? 0;
    const b = index.get(message.to) ?? 0;
    const labelWidth = numberedLabel(messageIndex, message.label).length * LABEL_CHAR_WIDTH + 24;

    if (a === b) {
      // Self-call: the label sits right of the loop.
      const needed = SELF_LOOP + labelWidth;
      if (a < gaps.length) gaps[a] = Math.max(gaps[a], needed);
      else rightExtra = Math.max(rightExtra, needed);
      return;
    }

    const left = Math.min(a, b);
    const right = Math.max(a, b);
    const span = gaps.slice(left, right).reduce((sum, gap) => sum + gap, 0);
    if (span < labelWidth) gaps[right - 1] += labelWidth - span;
  });

  const x = new Map<string, number>();
  const headWidth = new Map<string, number>();
  let current = MARGIN + headWidths[0] / 2;
  participants.forEach((p, i) => {
    x.set(p.id, current);
    headWidth.set(p.id, headWidths[i]);
    current += gaps[i] ?? 0;
  });

  const last = participants.length - 1;
  const width = (x.get(participants[last].id) ?? 0) + Math.max(headWidths[last] / 2, rightExtra) + MARGIN;
  const height = FIRST_MESSAGE_Y + messages.length * MESSAGE_GAP + MARGIN;
  return { x, headWidth, width, height };
}

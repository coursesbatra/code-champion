import type { UmlClass, UmlGroup, UmlRelation } from "../../types/lesson";

// Sizes in SVG units. Text is monospace, so its width can be estimated from the character count.
const CHAR_WIDTH = 7.3;
const NAME_CHAR_WIDTH = 8.6;
const PAD_X = 12;
const LINE = 18;
const NAME_HEIGHT = 26;
const STEREOTYPE_HEIGHT = 16;
const EMPTY_COMPARTMENT = 10;
const MIN_WIDTH = 170;
const GAP_X = 80;
export const LABEL_CHAR_WIDTH = 6.6;
const LABEL_ROOM = 40;
/** How far an elbow arrow starts above/below the center, so it doesn't overlap a straight arrow. */
const ELBOW_OFFSET = 14;
const GAP_Y = 44;
const MARGIN = 16;
/** Space between a group's frame and its classes. The title needs extra room at the top. */
const GROUP_PAD = 16;
const GROUP_TITLE = 28;

export interface ClassBox {
  item: UmlClass;
  x: number;
  y: number;
  width: number;
  height: number;
  /** y of the line under the name, and of the line between attributes and methods. */
  headerBottom: number;
  attributesBottom: number;
}

export interface GroupFrame {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ClassLayout {
  frames: GroupFrame[];
  boxes: Map<string, ClassBox>;
  width: number;
  height: number;
  lineHeight: number;
  padX: number;
}

function compartmentHeight(lines: number) {
  return lines === 0 ? EMPTY_COMPARTMENT : lines * LINE + 8;
}

function headerHeight(item: UmlClass) {
  return NAME_HEIGHT + (item.stereotype ? STEREOTYPE_HEIGHT : 0);
}

function boxWidth(item: UmlClass) {
  const longestMember = Math.max(0, ...[...item.attributes, ...item.methods].map((line) => line.length));
  return Math.max(
    MIN_WIDTH,
    longestMember * CHAR_WIDTH + PAD_X * 2,
    item.name.length * NAME_CHAR_WIDTH + PAD_X * 2,
    ((item.stereotype?.length ?? 0) + 4) * CHAR_WIDTH + PAD_X * 2,
  );
}

function boxHeight(item: UmlClass) {
  return headerHeight(item) + compartmentHeight(item.attributes.length) + compartmentHeight(item.methods.length);
}

/** Places every class on a grid: one column per layer, all boxes in a column share its width. */
export function layoutClasses(classes: UmlClass[], relations: UmlRelation[], groups: UmlGroup[] = []): ClassLayout {
  const marginX = groups.length > 0 ? MARGIN + GROUP_PAD : MARGIN;
  const marginTop = groups.length > 0 ? marginX + GROUP_TITLE : MARGIN;
  const columns = Math.max(...classes.map((item) => item.col)) + 1;
  const rows = Math.max(...classes.map((item) => item.row)) + 1;

  const columnWidths = Array.from({ length: columns }, (_, col) =>
    Math.max(MIN_WIDTH, ...classes.filter((item) => item.col === col).map(boxWidth)),
  );
  const rowHeights = Array.from({ length: rows }, (_, row) =>
    Math.max(0, ...classes.filter((item) => item.row === row).map(boxHeight)),
  );

  // gaps[c] = space between column c and c + 1: wide enough for every label drawn in it.
  const colOf = new Map(classes.map((item) => [item.id, item.col]));
  const gaps = Array.from({ length: Math.max(0, columns - 1) }, () => GAP_X);
  for (const relation of relations) {
    const a = colOf.get(relation.from);
    const b = colOf.get(relation.to);
    if (a === undefined || b === undefined || Math.abs(a - b) !== 1 || !relation.label) continue;
    const gap = Math.min(a, b);
    gaps[gap] = Math.max(gaps[gap], labelWidth(relation.label) + LABEL_ROOM);
  }

  const columnX: number[] = [];
  columnWidths.forEach((_, col) => {
    columnX.push(col === 0 ? marginX : columnX[col - 1] + columnWidths[col - 1] + gaps[col - 1]);
  });
  const rowY = rowHeights.map((_, row) => marginTop + rowHeights.slice(0, row).reduce((sum, h) => sum + h + GAP_Y, 0));

  const boxes = new Map<string, ClassBox>();
  for (const item of classes) {
    const height = boxHeight(item);
    const headerBottom = headerHeight(item);
    // Center a box vertically in its row, so arrows between neighbours stay straight.
    const y = rowY[item.row] + (rowHeights[item.row] - height) / 2;
    boxes.set(item.id, {
      item,
      x: columnX[item.col],
      y,
      width: columnWidths[item.col],
      height,
      headerBottom,
      attributesBottom: headerBottom + compartmentHeight(item.attributes.length),
    });
  }

  const width = columnX[columns - 1] + columnWidths[columns - 1] + marginX;
  const height = rowY[rows - 1] + rowHeights[rows - 1] + marginX;
  const frames = groups.map((group) => frameAround(group, boxes));
  return { frames, boxes, width, height, lineHeight: LINE, padX: PAD_X };
}

function frameAround(group: UmlGroup, boxes: Map<string, ClassBox>): GroupFrame {
  const inside = group.classIds.flatMap((id) => boxes.get(id) ?? []);
  const x = Math.min(...inside.map((box) => box.x)) - GROUP_PAD;
  const y = Math.min(...inside.map((box) => box.y)) - GROUP_PAD - GROUP_TITLE;
  const right = Math.max(...inside.map((box) => box.x + box.width)) + GROUP_PAD;
  const bottom = Math.max(...inside.map((box) => box.y + box.height)) + GROUP_PAD;
  return { name: group.name, x, y, width: right - x, height: bottom - y };
}

export function labelWidth(label: string) {
  return label.length * LABEL_CHAR_WIDTH + 10;
}

export interface RoutedRelation {
  /** SVG path: straight, or an elbow (horizontal → vertical → horizontal). */
  d: string;
  /** Where the label sits: the middle of the line, or the middle of the elbow's vertical part. */
  labelX: number;
  labelY: number;
}

/**
 * Routes an arrow with right angles only, so arrows never cut across boxes diagonally:
 * - same column: straight vertical line between the boxes
 * - same row: straight horizontal line between the boxes
 * - otherwise: leave from the side, turn in the middle of the gap, enter the other box from the side
 */
export function routeRelation(from: ClassBox, to: ClassBox): RoutedRelation {
  const fromCenter = center(from);
  const toCenter = center(to);

  if (from.item.col === to.item.col) {
    const down = toCenter.y > fromCenter.y;
    const y1 = down ? from.y + from.height : from.y;
    const y2 = down ? to.y : to.y + to.height;
    return { d: `M${fromCenter.x},${y1} V${y2}`, labelX: fromCenter.x, labelY: (y1 + y2) / 2 };
  }

  const right = toCenter.x > fromCenter.x;
  const x1 = right ? from.x + from.width : from.x;
  const x2 = right ? to.x : to.x + to.width;

  if (from.item.row === to.item.row) {
    const y = fromCenter.y;
    return { d: `M${x1},${y} H${x2}`, labelX: (x1 + x2) / 2, labelY: y };
  }

  const down = toCenter.y > fromCenter.y;
  const offset = down ? ELBOW_OFFSET : -ELBOW_OFFSET;
  const y1 = fromCenter.y + offset;
  const y2 = toCenter.y - offset;
  const midX = (x1 + x2) / 2;
  return { d: `M${x1},${y1} H${midX} V${y2} H${x2}`, labelX: midX, labelY: (y1 + y2) / 2 };
}

export function center(box: ClassBox) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

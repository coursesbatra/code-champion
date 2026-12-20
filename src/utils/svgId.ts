/** Turns React's useId() value into a string that is safe inside url(#...) in SVG. */
export function svgId(reactId: string, name: string): string {
  return `${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${name}`;
}

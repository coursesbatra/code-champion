import { cleanCodeStandard } from "./cleanCode";
import { gitStandard } from "./git";
import { javaStandard } from "./java";
import { nodejsStandard } from "./nodejs";
import { pythonStandard } from "./python";
import { reactStandard } from "./react";
import { restApiStandard } from "./restApi";
import type { CodingStandard } from "./types";

/** All coding standards. Add a new one: create a file next to this one and list it here. */
export const standards: CodingStandard[] = [
  reactStandard,
  nodejsStandard,
  javaStandard,
  pythonStandard,
  cleanCodeStandard,
  gitStandard,
  restApiStandard,
];

export function findStandard(id: string | undefined): CodingStandard | undefined {
  return standards.find((standard) => standard.id === id);
}

export type { CodingStandard, StandardRule, StandardSection, CodeExample } from "./types";

import type { ComponentType } from "react";
import type { OopConcept } from "../../data";
import { AbstractionVisual } from "../visuals/AbstractionVisual";
import { ClassObjectVisual } from "../visuals/ClassObjectVisual";
import { CompositionVisual } from "../visuals/CompositionVisual";
import { EncapsulationVisual } from "../visuals/EncapsulationVisual";
import { InheritanceVisual } from "../visuals/InheritanceVisual";
import { PolymorphismVisual } from "../visuals/PolymorphismVisual";

/** Concept id → its interactive visualization. */
const VISUALS: Record<string, ComponentType<{ hint: string }>> = {
  "class-object": ClassObjectVisual,
  encapsulation: EncapsulationVisual,
  abstraction: AbstractionVisual,
  inheritance: InheritanceVisual,
  polymorphism: PolymorphismVisual,
  composition: CompositionVisual,
};

export function ConceptVisual({ concept }: { concept: OopConcept }) {
  const Visual = VISUALS[concept.id];
  // key: a fresh visual (clean state) for every concept page.
  return Visual ? <Visual key={concept.id} hint={concept.visualHint} /> : null;
}

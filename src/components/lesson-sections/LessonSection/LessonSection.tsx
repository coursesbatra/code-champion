import type { ComponentType } from "react";
import type { Lesson, LessonSectionId } from "../../../types/lesson";
import { DemoSection } from "../DemoSection";
import { FlowSection } from "../FlowSection";
import { HldSection } from "../HldSection";
import { LldSection } from "../LldSection";
import { PrerequisitesSection } from "../PrerequisitesSection";
import { SetupSection } from "../SetupSection";
import { WalkthroughSection } from "../WalkthroughSection";
import { WhatIsSection } from "../WhatIsSection";

const SECTIONS: Record<LessonSectionId, ComponentType<{ lesson: Lesson }>> = {
  what: WhatIsSection,
  prerequisites: PrerequisitesSection,
  flow: FlowSection,
  hld: HldSection,
  lld: LldSection,
  setup: SetupSection,
  walkthrough: WalkthroughSection,
  demo: DemoSection,
};

export function LessonSection({ id, lesson }: { id: LessonSectionId; lesson: Lesson }) {
  const Section = SECTIONS[id];
  return <Section lesson={lesson} />;
}

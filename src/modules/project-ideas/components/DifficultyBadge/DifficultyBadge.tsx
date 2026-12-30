import { Badge } from "../../../../components/ui/Badge";
import type { Difficulty, IdeaInput } from "../../data/types";

const ICONS: Record<Difficulty, string> = { Beginner: "🟢", Intermediate: "🟡", Advanced: "🔴" };

export function DifficultyBadge({ difficulty }: Pick<IdeaInput, "difficulty">) {
  if (!difficulty) return null;
  return (
    <Badge>
      <span aria-hidden>{ICONS[difficulty]}</span> {difficulty}
    </Badge>
  );
}

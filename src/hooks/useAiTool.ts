import { useEffect, useState } from "react";
import { AI_TOOLS, type AiTool } from "../data/aiTools";

const STORAGE_KEY = "ai-tool";

function getInitialTool(): AiTool {
  const saved = localStorage.getItem(STORAGE_KEY);
  return AI_TOOLS.find((tool) => tool.id === saved) ?? AI_TOOLS[0];
}

/** The AI coding tool the learner builds with. Remembered, so every lesson opens with the same choice. */
export function useAiTool() {
  const [tool, setTool] = useState<AiTool>(getInitialTool);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, tool.id);
  }, [tool]);

  return { tool, setTool };
}

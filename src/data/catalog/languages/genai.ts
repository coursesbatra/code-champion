import { devicon } from "../tech";
import type { CatalogProject, LanguageDefinition } from "../types";

/** A placeholder project. Replace it when its lesson is written. */
function comingSoon(number: number, runtime: string): CatalogProject {
  return {
    title: `LLM-Project${number}`,
    description: `Build an LLM app with ${runtime}.`,
    level: "Intermediate",
    status: "coming-soon",
  };
}

/** GenAI has no stacks: its projects are grouped in tabs (All, Node.js, Python). */
export const genai: LanguageDefinition = {
  id: "genai",
  name: "GenAI",
  tagline: "Build LLM apps with Node.js or Python.",
  logo: "/genai.svg",
  color: "#7c3aed",
  stacks: [],
  tabs: [
    {
      id: "nodejs",
      name: "Node.js",
      logo: devicon("nodejs/nodejs-original.svg"),
      projects: [
        {
          title: "LLM Hands-On 1: Weather Chatbot",
          description: "Your first LLM app: one Node.js file that chats in the terminal and knows the live weather.",
          level: "Beginner",
          status: "ready",
          lessonPath: "/learn/nodejs/weather-chatbot",
        },
        {
          title: "LLM Hands-On 2: Weather Chat with React",
          description: "A React + Express web chat with tool calling: the LLM decides when it needs the live weather.",
          level: "Intermediate",
          status: "ready",
          lessonPath: "/learn/nodejs/weather-chat",
        },
      ],
    },
    {
      id: "python",
      name: "Python",
      logo: devicon("python/python-original.svg"),
      projects: [comingSoon(1, "Python"), comingSoon(2, "Python")],
    },
  ],
};

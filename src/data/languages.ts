export interface Language {
  id: string;
  name: string;
  category: "Frontend" | "Backend" | "Full-stack";
  tagline: string;
  logo: string;
  color: string;
}

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

/** Languages the learner can pick on the home page. Projects live in projects.ts. */
export const languages: Language[] = [
  {
    id: "react",
    name: "React",
    category: "Frontend",
    tagline: "Build interactive user interfaces with components.",
    logo: `${DEVICON}/react/react-original.svg`,
    color: "#0ea5e9",
  },
  {
    id: "angular",
    name: "Angular",
    category: "Frontend",
    tagline: "Build structured apps with components, services and signals.",
    logo: `${DEVICON}/angularjs/angularjs-original.svg`,
    color: "#dd0031",
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "Full-stack",
    tagline: "Build the pages and the API in one React framework.",
    logo: `${DEVICON}/nextjs/nextjs-original.svg`,
    color: "#171717",
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "Backend",
    tagline: "Run JavaScript on the server and build APIs with Express.",
    logo: `${DEVICON}/nodejs/nodejs-original.svg`,
    color: "#16a34a",
  },
  {
    id: "java",
    name: "Java",
    category: "Backend",
    tagline: "Build robust, typed APIs with Spring Boot.",
    logo: `${DEVICON}/java/java-original.svg`,
    color: "#ea580c",
  },
  {
    id: "python",
    name: "Python",
    category: "Backend",
    tagline: "Build fast, modern APIs with FastAPI.",
    logo: `${DEVICON}/python/python-original.svg`,
    color: "#2563eb",
  },
];

export function findLanguage(languageId: string | undefined): Language | undefined {
  return languages.find((language) => language.id === languageId);
}

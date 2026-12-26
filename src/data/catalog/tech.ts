import type { Tech } from "./types";

/** Logos come from the Devicon CDN: devicon("react/react-original.svg"). */
export function devicon(path: string) {
  return `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${path}`;
}

/** Every framework used by a stack, defined once. */
export const tech = {
  react: { name: "React", logo: devicon("react/react-original.svg") },
  angular: { name: "Angular", logo: devicon("angularjs/angularjs-original.svg") },
  nextjs: { name: "Next.js", logo: devicon("nextjs/nextjs-original.svg") },
  nextjsApi: { name: "Next.js route handlers", logo: devicon("nextjs/nextjs-original.svg") },
  node: { name: "Node.js (Express)", logo: devicon("nodejs/nodejs-original.svg") },
  spring: { name: "Spring Boot", logo: devicon("spring/spring-original.svg") },
  fastapi: { name: "FastAPI", logo: devicon("fastapi/fastapi-original.svg") },
  aspnet: { name: "ASP.NET Core", logo: devicon("dotnetcore/dotnetcore-original.svg") },
} satisfies Record<string, Tech>;

import { comingSoonProjects } from "../comingSoon";
import { devicon, tech } from "../tech";
import type { LanguageDefinition } from "../types";

export const dotnet: LanguageDefinition = {
  id: "dotnet",
  name: ".NET (C#)",
  tagline: "Fast, typed web APIs with ASP.NET Core.",
  logo: devicon("csharp/csharp-original.svg"),
  color: "#7c3aed",
  stacks: [
    {
      id: "react-aspnet",
      frontend: tech.react,
      backend: tech.aspnet,
      description: "React UI with an ASP.NET Core Web API.",
      projects: comingSoonProjects("ASP.NET Core"),
    },
    {
      id: "angular-aspnet",
      frontend: tech.angular,
      backend: tech.aspnet,
      description: "Angular UI with an ASP.NET Core Web API: a common enterprise stack.",
      projects: comingSoonProjects("ASP.NET Core"),
    },
  ],
};

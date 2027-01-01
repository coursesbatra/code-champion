import reactCodeReview from "../skills/react-code-review/SKILL.md?raw";
import reactCodeAnalysis from "../skills/react-code-analysis/SKILL.md?raw";
import playwrightTestReview from "../skills/playwright-test-review/SKILL.md?raw";
import apiCodeReview from "../skills/api-code-review/SKILL.md?raw";
import securityCheck from "../skills/security-check/SKILL.md?raw";
import playwrightTestGenerator from "../skills/playwright-test-generator/SKILL.md?raw";
import unitTestGenerator from "../skills/unit-test-generator/SKILL.md?raw";
import dockerSnapshots from "../skills/docker-snapshots/SKILL.md?raw";
import dockerfileGenerator from "../skills/dockerfile-generator/SKILL.md?raw";
import pullRequestWriter from "../skills/pull-request-writer/SKILL.md?raw";
import readmeGenerator from "../skills/readme-generator/SKILL.md?raw";

/** Members only: the full text of every SKILL.md, by skill id. Import it only from the detail page (encrypted). */
export const skillContents: Record<string, string> = {
  "react-code-review": reactCodeReview,
  "react-code-analysis": reactCodeAnalysis,
  "playwright-test-review": playwrightTestReview,
  "api-code-review": apiCodeReview,
  "security-check": securityCheck,
  "playwright-test-generator": playwrightTestGenerator,
  "unit-test-generator": unitTestGenerator,
  "docker-snapshots": dockerSnapshots,
  "dockerfile-generator": dockerfileGenerator,
  "pull-request-writer": pullRequestWriter,
  "readme-generator": readmeGenerator,
};

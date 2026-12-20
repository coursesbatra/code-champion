export interface CodeExample {
  code: string;
  /** Any Shiki language: tsx, ts, js, java, python, bash, text... */
  language: string;
}

export interface StandardRule {
  title: string;
  why: string;
  good?: CodeExample;
  bad?: CodeExample;
}

export interface StandardSection {
  title: string;
  rules: StandardRule[];
}

export interface CodingStandard {
  id: string;
  name: string;
  /** "language": a language/framework. "platform": a practice used everywhere (Git, REST...). */
  kind: "language" | "platform";
  tagline: string;
  /** Image URL, or an emoji when there is no logo. */
  logo: string;
  color: string;
  tools: { name: string; purpose: string; link?: string }[];
  sections: StandardSection[];
}

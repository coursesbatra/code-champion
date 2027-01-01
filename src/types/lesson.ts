import type { ReactNode } from "react"

export interface Image {
    src: string
    alt: string
    caption?: string
}

export interface CodeSnippet {
    file: string
    language: string
    code: string
}

export interface FlowNode {
    id: string
    label: string
    icon: string
}

export interface FlowStep {
    from: string
    to: string
    label: string
}

export interface Flow {
    name: string
    steps: FlowStep[]
}

/** A skill file (SKILL.md) that builds this project, for Claude Code or GitHub Copilot. */
export interface SkillInfo {
    /** Also the folder name: SKILL.md goes in ".claude/skills/<name>/" or ".github/skills/<name>/". */
    name: string
    /** Leave out when the page already describes the skill. */
    description?: string
    /** Full content of SKILL.md. */
    content: string
    /** Button text when the project has several skills, e.g. "Database in Docker". */
    label?: string
}

export interface WalkthroughStep {
    title: string
    description: string
    command?: string
    files?: CodeSnippet[]
    tip?: string
}

/** One HLD scenario: given a state, do these steps, expect this result. */
export interface HldScenario {
    title: string
    given: string
    steps: string[]
    result: string
}

/** Several separately running apps that make one page (micro-frontends). Drawn above the HLD layers. */
export interface ServiceMapInfo {
    services: {
        name: string
        role: string
        /** Where it runs, e.g. "localhost:3001". */
        address: string
        items: string[]
        /** What this server sends to the browser. */
        sends: string
        /** Highlights the parent app. */
        main?: boolean
    }[]
    /** The browser page: which part comes from which app. */
    page: {
        title: string
        parts: { name: string; from: string; main?: boolean }[]
    }
}

/** A frame around the classes of one app, like a UML package. Its classes must sit next to each other on the grid. */
export interface UmlGroup {
    name: string
    classIds: string[]
}

/** One box in a UML class diagram: a class, module, component, hook or interface. */
export interface UmlClass {
    id: string
    name: string
    /** Shown as «stereotype», e.g. "interface", "component", "hook", "service". */
    stereotype?: string
    /** e.g. "+ title: string", "- pool: Pool". */
    attributes: string[]
    /** e.g. "+ findAll(): Promise<Task[]>". */
    methods: string[]
    /** Grid position: columns go left → right (layers), rows top → bottom. */
    col: number
    row: number
}

/**
 * UML relations:
 * - uses: dependency (dashed line, open arrow): "calls / imports"
 * - has: association (solid line, open arrow): "holds a reference to"
 * - realizes: realization (dashed line, hollow triangle): "implements / maps to"
 */
export interface UmlRelation {
    from: string
    to: string
    kind: "uses" | "has" | "realizes"
    label?: string
}

export interface UmlSequence {
    name: string
    /** Lifelines from left to right. */
    participants: { id: string; label: string }[]
    /** A message with reply: true is drawn as a dashed return arrow. from === to is a self-call. */
    messages: { from: string; to: string; label: string; reply?: boolean }[]
}

/** Low-level design: UML class diagram + sequence diagrams + design decisions. */
export interface Lld {
    intro: string
    classDiagram: {
        classes: UmlClass[]
        relations: UmlRelation[]
        groups?: UmlGroup[]
    }
    sequences: UmlSequence[]
    /** Design decisions and the principle behind each one. */
    decisions: { principle: string; how: string }[]
}

/**
 * One step of an install guide.
 * `language` is for the command block (default: terminal).
 * `choices` are alternatives inside one step: the learner follows only one of them.
 */
export interface InstallStep {
    /** Short bold heading, e.g. "Create the table". */
    title?: string
    text: string
    /** Small actions inside the step, in order, e.g. one per click. */
    actions?: string[]
    command?: string
    language?: string
    link?: { label: string; url: string }
    choices?: {
        label: string
        text: string
        command: string
        language?: string
    }[]
}

/** Different ways to install the lesson's database. The learner follows one option. */
export interface DatabaseInstall {
    title: string
    intro: string
    options: {
        name: string
        /** Who this way is for, e.g. "Windows · includes pgAdmin". */
        bestFor: string
        /**
         * `language` is for the command block (default: terminal).
         * `choices` are alternatives inside one step: the learner follows only one of them.
         */
        steps: {
            /** Short bold heading, e.g. "Create the table". */
            title?: string
            text: string
            command?: string
            language?: string
            link?: { label: string; url: string }
            choices?: {
                label: string
                text: string
                command: string
                language?: string
            }[]
        }[]
    }[]
    troubleshooting: { problem: string; fix: string }[]
}

/** Every lesson follows the same sections, in this order. LLD is optional (shown only when set). */
export interface Lesson {
    title: string
    subtitle: string

    // 1. What is it?
    whatIs: {
        summary: string
        image?: Image
        /** A wide diagram that explains the whole project on one page. Shown full width under the summary. */
        overview?: Image
        terms: { term: string; meaning: string }[]
        problemStatement: string
        goals: string[]
        /** HTTP status codes this project's API returns. Shows the status code reference when set. */
        statusCodes?: number[]
    }

    // 2. Prerequisites
    prerequisites: {
        name: string
        why: string
        check?: string
        link?: string
    }[]

    // 3. How it flows (animated)
    flow: {
        intro: string
        nodes: FlowNode[]
        flows: Flow[]
    }

    // 4. HLD & scenarios
    hld: {
        intro: string
        serviceMap?: ServiceMapInfo
        /** Heading above the layers. Default: "High-level design". */
        layersTitle?: string
        layers: { name: string; description: string; items: string[] }[]
        scenarios: HldScenario[]
    }

    // 4b. LLD: UML class + sequence diagrams (optional)
    lld?: Lld

    // 5. Set-up
    setup: {
        tools: { name: string; version: string; why: string; link?: string }[]
        dependencies: {
            name: string
            kind: "dependency" | "devDependency"
            why: string
        }[]
        commands: { label: string; command: string }[]
        /** Short "how to get the database" message (e.g. Docker or a Windows install), shown above the commands. */
        databaseNote?: ReactNode
        /** Step-by-step ways to install the database, shown before the commands. Use this or databaseNote. */
        databaseInstall?: DatabaseInstall
        note?: string
    }

    // 6. Walkthrough
    walkthrough: WalkthroughStep[]

    // 7. Try it live: screenshots of the finished app + the skill that builds it
    demo?: {
        intro: string
        screenshots: Image[]
        /** One project = one skill. Use an array only for versions of it, e.g. Docker / pgAdmin: the learner picks one. */
        skill?: SkillInfo | SkillInfo[]
        nextSteps: string[]
    }
}

export const LESSON_SECTIONS = [
    { id: "what", label: "What is it?", icon: "💡" },
    { id: "prerequisites", label: "Prerequisites", icon: "🧰" },
    { id: "setup", label: "Set-up", icon: "⚙️" },
    { id: "demo", label: "Try it live", icon: "🚀" },
    { id: "walkthrough", label: "Walkthrough", icon: "🚶" },
    { id: "flow", label: "How it flows", icon: "🎬" },
    { id: "hld", label: "HLD & scenarios", icon: "🏗️" },
    { id: "lld", label: "LLD", icon: "🧩" },
] as const

export type LessonSectionId = (typeof LESSON_SECTIONS)[number]["id"]

export type LessonSectionInfo = (typeof LESSON_SECTIONS)[number]

/** The sections this lesson actually has (LLD only when the lesson defines it). */
export function getLessonSections(lesson: Lesson): LessonSectionInfo[] {
    return LESSON_SECTIONS.filter(
        (section) => section.id !== "lld" || lesson.lld !== undefined,
    )
}

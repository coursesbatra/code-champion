# Learning Website – Project Guide

## About this project
A learning website that helps people learn programming languages and gain confidence
through guided lessons, hints, practice exercises, and friendly code reviews.

The home page (`/`) is **Learn by project**. The catalog (languages, stacks, project list) is public; lessons, OOP, standards, status codes and the full SKILL files
are for paying members (see "Members, login and encrypted lessons" below).

In learn by project, the learner picks a **language** (parent: React, Angular, Next.js, Node.js, Java, Python), then a
**project** under it (sub-project, e.g. CRUD), and goes through a 7-section lesson:
What is it? → Prerequisites → Set-up → Try it live → Walkthrough → How it flows (animated) → HLD & scenarios →
LLD (UML class + sequence diagrams). The tab order lives in `LESSON_SECTIONS` (`src/types/lesson.ts`).

## Folder structure
```
.claude/
├── CLAUDE.md               # This file
└── skills/
    ├── lesson-builder/     # How to create lessons (7-section structure)
    └── crud/               # CRUD mentor + set-up guides per stack
apps-script/Code.gs         # Backend: Google Apps Script bound to the members Google Sheet (paste into the Apps Script editor)
vite-plugins/               # encryptLessons.ts: encrypts lesson and members-module chunks at build time
src/                        # The learning website (React + TypeScript + Vite), run from the project root
├── data/catalog/           # /: Language → Stack → Project (one file per language in languages/); GenAI has project tabs instead of stacks
├── data/languages.ts       # Languages used by the lesson pages
├── data/projects.ts        # Projects, one entry per language version
├── content/<project>/<language>.tsx   # Lesson text (7 sections)
├── content/<project>/shared.ts        # Lesson parts shared by every backend of a project (frontend steps, scenarios, curl tests)
├── demos/<project>/<language>/        # Real project code (shown in the walkthrough)
├── demos/<project>/frontend/          # One React frontend shared by all backends (crud, auth-rbac): same API contract everywhere
└── modules/                # Self-contained features, separate from projects
    ├── status-codes/       # /status-code: HTTP status code reference
    ├── standards/          # /standards: coding standards per language and platform
    ├── setup/              # /setup: database set-up guides (PostgreSQL and MongoDB, each installed locally or in Docker)
    ├── oops/               # /oops: OOP concepts with interactive visualizations + code in 4 languages
    ├── skill-files/        # /skill-files (public list), /skill-files/:skillId (members): ready-made SKILL.md files in skills/<name>/, listed in data/index.ts (public) and data/contents.ts (members)
    ├── feedback/           # /feedback (logged-in members), /testimonials (public), /admin/feedback: feedback and testimonials, saved in the Feedback tab
    ├── project-ideas/      # /project-ideas (public), /admin/project-ideas: "More Project Ideas", saved in the ProjectIdeas tab
    └── auth/               # /login, /admin: members login (Apps Script backend), locked lessons, watermark
```

## Commands (run in the project root)
- `npm install`: install dependencies
- `npm run dev`: start the site at http://localhost:5173
- `npm run build`: type-check and build

## Members, login and encrypted lessons
- Backend = `apps-script/Code.gs` on a Google Sheet (tabs Users, Plans, Discounts, Settings, AuditLog, Feedback, ProjectIdeas,
  plus read-only FILTER views Pending / Active / Expired / Rejected Users). Statuses: active, pending, rejected, blocked.
  No Node/serverless backend.
  The admin adds paid users (plans 3M / 6M / 1Y); one device per user; sessions last 7 days (8 h for admins).
- `/signup`: visitors fill in their details (with phone, optional remarks and a required "Tell me about yourself"), pick a plan (price from the Plans tab) and can
  apply a discount code (Discounts tab). "Continue to payment" opens a dialog (UPI QR, WhatsApp group); only Confirm
  saves the user, with status `pending`. They can log in once the admin sets it to `active` after checking the payment.
  Or they choose "Already bought <course> from Topmate" (`courseAccess`): no plan, 0 to pay, the admin checks Topmate.
  The course name is `topmate_course` in the Settings tab.
  Currency, sign-up on/off, UPI ID, QR image (`public/payment-qr.png` by default) and WhatsApp link are in the
  Settings tab. No payment provider is connected.
- `/testimonials` (header button for visitors) shows the testimonials an admin chose: in `/admin/feedback`, or with the
  `show` and `company` columns of the Feedback tab. The public `testimonials` action never returns emails.
- `.env.local` (never committed): `VITE_APPS_SCRIPT_URL` (web app URL) and `LESSON_KEY` (32 bytes, base64).
  The same `LESSON_KEY` goes into the Apps Script's Script Properties.
- Lessons load lazily from `src/content/index.ts`; each lesson file needs `export default`.
  The members-only modules (oops, setup, standards, status-codes, skill-files) expose their pages through `members.ts`, loaded by
  `<ProtectedView>` in their `routes.tsx`; only `routes.tsx` and `index.ts` of those modules are public
  (in skill-files, the list page and `data/index.ts` are public too).
- `npm run build` encrypts every chunk with lesson, demo, skill or members-module code into `dist/lessons/*.bin`
  (decrypted by `src/protected/loader.ts`) and fails without `LESSON_KEY`. Never import those files from public
  code, or the build stops (that would ship them unencrypted).

## Code conventions
- Every component lives in its own folder: `Name.tsx` + `Name.module.css` + `index.ts`.
- Styling with CSS Modules only; `src/styles/global.css` holds just theme tokens, reset and base styles.
- Reuse `components/ui/*` (Button, Badge, Card, Note, DataTable…) instead of repeating styles.
- The menu bar under the header (`components/MainNav`) links the main sections; add new sections there.
- Navigation with react-router-dom: routes in `src/router.tsx`, nested layouts with `<Outlet />`, `NavLink` for active states.
- Features that are not projects (references, standards...) are modules: `src/modules/<name>/` with its own
  `data/`, `components/`, `pages/`, a `routes.tsx` exporting `RouteObject[]`, and an `index.ts` public API.
  The router spreads each module's routes; other code imports only from the module's `index.ts`.

## How Claude should help learners
- Be encouraging and patient; build confidence before correcting mistakes.
- Explain concepts step by step in simple language with small examples.
- Give hints first; reveal full solutions only when the learner asks.
- Suggest a small practice exercise after explaining a concept.
- When reviewing learner code, mention what is good first, then improvements.
- Match the learner's level (beginner → intermediate → advanced).

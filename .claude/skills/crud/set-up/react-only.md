# Stage 1: React only (no backend)

Learn CRUD in React first, saving data in the browser's `localStorage` instead of a server.
After this, connect **one** backend (Node.js, Java or FastAPI).

## Prerequisites
- Node.js 20+ (`node -v`) and npm (`npm -v`)
- VS Code
- Basic HTML, CSS and JavaScript (arrow functions, `map`, `filter`, spread `...`)

## Create the project
```bash
npm create vite@latest crud-react -- --template react-ts
cd crud-react
npm install
npm run dev
```
Open http://localhost:5173

## Dependencies (all come with the Vite template, nothing extra to install)
| Package                  | Type | Why                                       |
|--------------------------|------|-------------------------------------------|
| react, react-dom         | dep  | Build the UI and render it in the browser |
| vite                     | dev  | Fast dev server and build tool            |
| @vitejs/plugin-react     | dev  | Lets Vite understand React (JSX)          |
| typescript, @types/react, @types/react-dom | dev | Type-safe code              |

## Folder structure
Every component has its own folder and CSS Module (`*.module.css`).
```
src/
├── types/task.ts                 # Task type
├── services/taskStorage.ts       # Read/write localStorage (our "fake backend")
├── hooks/useTasks.ts             # CRUD logic + state
├── components/
│   ├── Button/                   # Reusable button (Button.tsx + Button.module.css)
│   ├── TaskForm/                 # Create / edit form
│   ├── TaskList/                 # List with edit/delete buttons
│   └── TaskApp/                  # Puts it all together
├── App.tsx
└── main.tsx
```

The full code for every file is in the website lesson (`src/demos/crud/react/`).

## Why this design?
- `taskStorage.ts` is the only file that knows about `localStorage`. Later, we replace it
  with API calls to a real backend, and nothing else needs to change.

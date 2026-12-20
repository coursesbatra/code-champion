# React Frontend Set-up (shared by every stack)

React + TypeScript + Vite. Runs at `http://localhost:5173`.

## 1. Create the app
```bash
cd crud-app
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install axios
```

## 2. Folder structure
```
frontend/
├── src/
│   ├── api/
│   │   └── tasks.ts        # All API calls in one place
│   ├── components/
│   │   ├── TaskForm.tsx    # Create / update form
│   │   └── TaskList.tsx    # Shows tasks with edit/delete buttons
│   ├── types/
│   │   └── task.ts         # Task type
│   ├── App.tsx
│   └── main.tsx
├── .env
└── package.json
```

## 3. Environment variable
`frontend/.env`
```
VITE_API_URL=http://localhost:8000/api
```

## 4. Task type
`src/types/task.ts`
```ts
export interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export type TaskInput = Pick<Task, "title" | "completed">;
```

## 5. API layer
`src/api/tasks.ts`
```ts
import axios from "axios";
import type { Task, TaskInput } from "../types/task";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

export const getTasks = async (): Promise<Task[]> =>
  (await api.get<Task[]>("/tasks")).data;

export const getTask = async (id: number): Promise<Task> =>
  (await api.get<Task>(`/tasks/${id}`)).data;

export const createTask = async (input: TaskInput): Promise<Task> =>
  (await api.post<Task>("/tasks", input)).data;

export const updateTask = async (id: number, input: TaskInput): Promise<Task> =>
  (await api.put<Task>(`/tasks/${id}`, input)).data;

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
```

## 6. Run
```bash
npm run dev
```

## Standards
- Components only show UI; all HTTP calls live in `src/api/`.
- Use TypeScript types for every API response.
- Show loading and error states for every request.
- Never hard-code the API URL; use `VITE_API_URL`.

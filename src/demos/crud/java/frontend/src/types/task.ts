export interface Task {
  id: number; // the database creates it (IDENTITY), so it's a number now
  title: string;
  completed: boolean;
  createdAt: string;
}

/** The fields a user can create or change. */
export type TaskInput = Pick<Task, "title" | "completed">;

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

/** The fields a user can create or change. */
export type TaskInput = Pick<Task, "title" | "completed">;

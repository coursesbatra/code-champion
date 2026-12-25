import { useState } from "react";
import { taskApi } from "@/services/taskApi";
import type { Task, TaskInput } from "@/types/task";

/**
 * All CRUD logic in one place. The first list comes from the server (page.tsx already read it),
 * so there is no "Loading…" step: create, update and delete go through the API.
 */
export function useTasks(initialTasks: Task[], initialError = "") {
  const [tasks, setTasks] = useState(initialTasks);
  const [error, setError] = useState(initialError);

  /** Runs one API call and shows its error message if it fails. */
  async function run(action: () => Promise<void>) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  // CREATE: the server returns the saved task (with its new id).
  function createTask(input: TaskInput) {
    return run(async () => {
      const task = await taskApi.create(input);
      setTasks((prev) => [...prev, task]);
    });
  }

  // UPDATE
  function updateTask(id: number, input: TaskInput) {
    return run(async () => {
      const updated = await taskApi.update(id, input);
      setTasks((prev) => prev.map((task) => (task.id === id ? updated : task)));
    });
  }

  // DELETE
  function deleteTask(id: number) {
    return run(async () => {
      await taskApi.remove(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    });
  }

  return { tasks, error, createTask, updateTask, deleteTask };
}

import { useCallback, useEffect, useState } from "react";
import { taskApi } from "../services/taskApi";
import type { ReadInfo, Task, TaskInput } from "../types/task";

/** All CRUD logic in one place, backed by the Express API (MongoDB + Redis). */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [readInfo, setReadInfo] = useState<ReadInfo | null>(null); // null = the list changed since the last read
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /** Runs one API call and shows its error message if it fails. */
  const run = useCallback(async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }, []);

  // READ: used when the app starts and by the Reload button.
  const loadTasks = useCallback(
    () =>
      run(async () => {
        const result = await taskApi.getAll();
        setTasks(result.tasks);
        setReadInfo(result.readInfo);
      }),
    [run],
  );

  useEffect(() => {
    loadTasks().finally(() => setLoading(false));
  }, [loadTasks]);

  // CREATE: the server returns the saved task (with its new id).
  function createTask(input: TaskInput) {
    return run(async () => {
      const task = await taskApi.create(input);
      setTasks((prev) => [...prev, task]);
      setReadInfo(null);
    });
  }

  // UPDATE
  function updateTask(id: string, input: TaskInput) {
    return run(async () => {
      const updated = await taskApi.update(id, input);
      setTasks((prev) => prev.map((task) => (task.id === id ? updated : task)));
      setReadInfo(null);
    });
  }

  // DELETE
  function deleteTask(id: string) {
    return run(async () => {
      await taskApi.remove(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      setReadInfo(null);
    });
  }

  return { tasks, readInfo, loading, error, loadTasks, createTask, updateTask, deleteTask };
}

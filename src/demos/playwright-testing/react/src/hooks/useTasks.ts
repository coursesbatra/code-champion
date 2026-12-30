import { useEffect, useState } from "react";
import { loadTasks, saveTasks } from "../services/taskStorage";
import type { Task, TaskInput } from "../types/task";

/** All CRUD logic in one place. Components only call these functions. */
export function useTasks() {
  // READ: load saved tasks once, when the app starts.
  const [tasks, setTasks] = useState<Task[]>(loadTasks);

  // Save every time the list changes.
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // CREATE
  function createTask(input: TaskInput) {
    const task: Task = {
      id: crypto.randomUUID(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, task]);
  }

  // UPDATE
  function updateTask(id: string, input: TaskInput) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...input } : task)),
    );
  }

  // DELETE
  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return { tasks, createTask, updateTask, deleteTask };
}

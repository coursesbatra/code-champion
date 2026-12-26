import { useSyncExternalStore } from "react";
import { taskStore } from "@/services/taskStore";
import type { Task, TaskInput } from "@/types/task";

/** All CRUD logic in one place. Components only call these functions. */
export function useTasks() {
  // READ: null on the server, the saved tasks in the browser.
  const tasks = useSyncExternalStore(taskStore.subscribe, taskStore.getSnapshot, taskStore.getServerSnapshot);

  // CREATE
  function createTask(input: TaskInput) {
    const task: Task = {
      id: crypto.randomUUID(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    taskStore.setTasks([...taskStore.getSnapshot(), task]);
  }

  // UPDATE
  function updateTask(id: string, input: TaskInput) {
    taskStore.setTasks(taskStore.getSnapshot().map((task) => (task.id === id ? { ...task, ...input } : task)));
  }

  // DELETE
  function deleteTask(id: string) {
    taskStore.setTasks(taskStore.getSnapshot().filter((task) => task.id !== id));
  }

  return { tasks: tasks ?? [], loading: tasks === null, createTask, updateTask, deleteTask };
}

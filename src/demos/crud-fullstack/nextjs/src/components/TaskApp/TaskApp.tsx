"use client"; // runs in the browser: it has state and click handlers. Everything it imports does too.

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import type { Task } from "@/types/task";
import { TaskForm } from "../TaskForm/TaskForm";
import { TaskList } from "../TaskList/TaskList";
import styles from "./TaskApp.module.css";

interface TaskAppProps {
  /** Read from the database by the server (page.tsx) before the page was sent. */
  initialTasks: Task[];
  initialError?: string;
}

/** Connects the CRUD logic (useTasks) to the UI. */
export function TaskApp({ initialTasks, initialError }: TaskAppProps) {
  const { tasks, error, createTask, updateTask, deleteTask } = useTasks(initialTasks, initialError);
  const [editingId, setEditingId] = useState<number | null>(null);
  const doneCount = tasks.filter((task) => task.completed).length;

  return (
    <div className={styles.app}>
      <h2 className={styles.title}>My Tasks</h2>

      <TaskForm submitLabel="Add task" onSubmit={(title) => createTask({ title, completed: false })} />

      {error && (
        <p className={styles.error} role="alert">
          ⚠️ {error}
        </p>
      )}

      <TaskList
        tasks={tasks}
        editingId={editingId}
        onEdit={setEditingId}
        onCancelEdit={() => setEditingId(null)}
        onSave={async (task, title) => {
          await updateTask(task.id, { title, completed: task.completed });
          setEditingId(null);
        }}
        onToggle={(task) => updateTask(task.id, { title: task.title, completed: !task.completed })}
        onDelete={deleteTask}
      />

      <p className={styles.count}>
        {doneCount} of {tasks.length} done
      </p>
    </div>
  );
}

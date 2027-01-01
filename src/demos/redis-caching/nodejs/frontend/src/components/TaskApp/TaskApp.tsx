import { useState } from "react";
import { useTasks } from "../../hooks/useTasks";
import { CacheStatusBar } from "../CacheStatusBar/CacheStatusBar";
import { TaskForm } from "../TaskForm/TaskForm";
import { TaskList } from "../TaskList/TaskList";
import styles from "./TaskApp.module.css";

/** Connects the CRUD logic (useTasks) to the UI, with loading and error states. */
export function TaskApp() {
  const { tasks, readInfo, loading, error, loadTasks, createTask, updateTask, deleteTask } = useTasks();
  const [editingId, setEditingId] = useState<string | null>(null);
  const doneCount = tasks.filter((task) => task.completed).length;

  return (
    <div className={styles.app}>
      <h2 className={styles.title}>My Tasks</h2>

      <TaskForm submitLabel="Add task" onSubmit={(title) => createTask({ title, completed: false })} />

      <CacheStatusBar readInfo={readInfo} onReload={loadTasks} />

      {error && (
        <p className={styles.error} role="alert">
          ⚠️ {error}
        </p>
      )}

      {loading ? (
        <p className={styles.status}>Loading tasks…</p>
      ) : (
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
      )}

      <p className={styles.count}>
        {doneCount} of {tasks.length} done
      </p>
    </div>
  );
}

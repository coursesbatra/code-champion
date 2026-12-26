import type { Task } from "../../types/task";
import { Button } from "../Button/Button";
import { TaskForm } from "../TaskForm/TaskForm";
import styles from "./TaskList.module.css";

interface TaskListProps {
  tasks: Task[];
  editingId: number | null;
  onEdit: (id: number) => void;
  onCancelEdit: () => void;
  onSave: (task: Task, title: string) => void;
  onToggle: (task: Task) => void;
  onDelete: (id: number) => void;
}

/** READ: shows every task, with buttons for UPDATE and DELETE. */
export function TaskList({
  tasks,
  editingId,
  onEdit,
  onCancelEdit,
  onSave,
  onToggle,
  onDelete,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <p className={styles.empty}>No tasks yet. Add your first one above!</p>;
  }

  return (
    <ul className={styles.list}>
      {tasks.map((task) => (
        <li key={task.id} className={styles.item}>
          {editingId === task.id ? (
            <TaskForm
              initialTitle={task.title}
              submitLabel="Save"
              onSubmit={(title) => onSave(task, title)}
              onCancel={onCancelEdit}
            />
          ) : (
            <>
              <label className={task.completed ? `${styles.label} ${styles.done}` : styles.label}>
                <input type="checkbox" checked={task.completed} onChange={() => onToggle(task)} />
                {task.title}
              </label>
              <div className={styles.actions}>
                <Button variant="secondary" onClick={() => onEdit(task.id)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => onDelete(task.id)}>
                  Delete
                </Button>
              </div>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

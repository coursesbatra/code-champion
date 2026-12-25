import { connection } from "next/server";
import { Suspense } from "react";
import { TaskApp } from "@/components/TaskApp/TaskApp";
import * as taskService from "@/server/taskService";
import type { Task } from "@/types/task";
import styles from "./page.module.css";

/**
 * A Server Component (the default in the App Router): it runs on the server only,
 * so it can call the service directly, without fetch. The page shell is sent at once;
 * the task list streams in as soon as the database answers.
 */
export default function HomePage() {
  return (
    <main>
      <Suspense fallback={<p className={styles.loading}>Loading tasks…</p>}>
        <TaskLoader />
      </Suspense>
    </main>
  );
}

/** Reads the tasks on every request, then hands them to the interactive TaskApp. */
async function TaskLoader() {
  await connection(); // "wait for a real request": never read the database at build time

  let tasks: Task[] = [];
  let error = "";
  try {
    tasks = await taskService.findAll();
  } catch (err) {
    console.error(err);
    error = "Cannot load tasks. Is PostgreSQL running, and is DATABASE_URL set in .env.local?";
  }

  return <TaskApp initialTasks={tasks} initialError={error} />;
}

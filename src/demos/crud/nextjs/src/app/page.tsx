import { TaskApp } from "@/components/TaskApp/TaskApp";

/**
 * The page at "/". It is a Server Component (the default), but it has nothing to do on the server:
 * it only places TaskApp, the Client Component that holds the whole app.
 */
export default function HomePage() {
  return (
    <main>
      <TaskApp />
    </main>
  );
}

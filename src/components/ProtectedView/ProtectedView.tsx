import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../../modules/auth";
import { loadEncryptedModule } from "../../protected/loader";
import styles from "./ProtectedView.module.css";

interface ProtectedViewProps<M> {
  /** The manifest entry, e.g. "module:oops" (src/modules/oops/members.ts). */
  entry: string;
  /** `() => import("./members")`: used in dev, and what makes the build put the code in its own (encrypted) chunk. */
  load: () => Promise<M>;
  render: (module: M) => ReactNode;
}

type State<M> = { status: "loading" } | { status: "ready"; module: M } | { status: "error"; message: string };

/**
 * Renders members-only code. In dev it imports it directly; in a build it decrypts it with the members key
 * (src/protected/loader.ts). Use it only where the visitor is already known to be a member.
 */
export function ProtectedView<M>({ entry, load, render }: ProtectedViewProps<M>) {
  const { getLessonKey, handleError } = useAuth();
  const [state, setState] = useState<State<M>>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    const loading = import.meta.env.DEV ? load() : getLessonKey().then((key) => loadEncryptedModule<M>(entry, key));
    loading
      .then((module) => !cancelled && setState({ status: "ready", module }))
      .catch((error: unknown) => {
        if (cancelled) return;
        handleError(error);
        setState({ status: "error", message: error instanceof Error ? error.message : "This content could not be loaded." });
      });
    return () => {
      cancelled = true;
    };
  }, [entry, load, getLessonKey, handleError]);

  if (state.status === "loading") return <p className={styles.message}>Unlocking…</p>;
  if (state.status === "error") return <p className={styles.message}>{state.message}</p>;
  return <>{render(state.module)}</>;
}

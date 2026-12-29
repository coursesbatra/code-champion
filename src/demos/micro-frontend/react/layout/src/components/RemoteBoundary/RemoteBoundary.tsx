import { Component, Suspense } from "react";
import type { ReactNode } from "react";
import styles from "./RemoteBoundary.module.css";

interface RemoteBoundaryProps {
  /** Shown to the user, e.g. "Products". */
  name: string;
  children: ReactNode;
}

/**
 * Wrap every remote in this. While it downloads we show "Loading"; if its server is down
 * only this part of the page fails, and the header and the other remote keep working.
 * React error boundaries must be class components.
 */
export class RemoteBoundary extends Component<RemoteBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { name, children } = this.props;

    if (this.state.failed) {
      return (
        <div role="alert" className={styles.error}>
          <p>{name} is not available right now.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      );
    }

    return <Suspense fallback={<p>Loading {name}…</p>}>{children}</Suspense>;
  }
}

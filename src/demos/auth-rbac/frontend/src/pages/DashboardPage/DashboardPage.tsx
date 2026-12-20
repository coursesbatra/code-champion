import { useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { RoleBadge } from "../../components/RoleBadge/RoleBadge";
import { PERMISSION_LABELS } from "../../config/roles";
import { authApi } from "../../services/authApi";
import type { Permission, User } from "../../types/auth";
import styles from "./DashboardPage.module.css";

const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[];

/** Shows who you are and what your role allows. The button makes a real protected API call. */
export function DashboardPage() {
  const { user, can } = useAuth();
  const [serverUser, setServerUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  async function askServer() {
    setError("");
    try {
      setServerUser(await authApi.me());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    }
  }

  if (!user) return null;

  return (
    <>
      <h1 className={styles.title}>Hi, {user.name} 👋</h1>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2>Your profile</h2>
          <dl className={styles.details}>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Role</dt>
            <dd>
              <RoleBadge role={user.role} />
            </dd>
            <dt>Member since</dt>
            <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
          </dl>
        </section>

        <section className={styles.card}>
          <h2>What your role can do</h2>
          <ul className={styles.permissions}>
            {ALL_PERMISSIONS.map((permission) => (
              <li key={permission} className={can(permission) ? styles.allowed : styles.denied}>
                {can(permission) ? "✅" : "🚫"} {PERMISSION_LABELS[permission]} <code>{permission}</code>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={styles.card}>
        <h2>Call a protected endpoint</h2>
        <p className={styles.hint}>
          Sends <code>GET /api/auth/me</code> with your access token. If the token has expired, the app refreshes it
          and retries without you noticing.
        </p>
        <Button onClick={askServer}>Ask the server who I am</Button>
        {error && <Alert>{error}</Alert>}
        {serverUser && <pre className={styles.response}>{JSON.stringify(serverUser, null, 2)}</pre>}
      </section>
    </>
  );
}

import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { useAuth } from "../../context/useAuth";
import styles from "./LoginPage.module.css";

/** Route "/login": email + password. After logging in, admins go to /admin; others go back to the page they came from. */
export function LoginPage() {
  const { status, user, notice, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Also runs right after a successful login: the status changes to signedIn and this redirects.
  if (status === "signedIn") return <Navigate to={user?.role === "admin" ? "/admin" : from} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <Card padding="lg" className={styles.card}>
        <h1>Log in</h1>
        <p className={styles.lead}>Use the email and password of your account.</p>

        {notice && !error && <p className={styles.notice}>{notice}</p>}

        <form className={styles.form} onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <Button type="submit" disabled={busy}>
            {busy ? "Checking…" : "Log in"}
          </Button>
        </form>

        <p className={styles.links}>
          <Link to="/change-password" state={{ email }}>
            Change password
          </Link>
        </p>

        <p className={styles.help}>
          Logging in here logs you out on your other device. No account yet? <Link to="/signup">Sign up</Link> for a
          3-month, 6-month or 1-year plan.
        </p>
      </Card>
    </div>
  );
}

import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Alert } from "../../components/Alert/Alert";
import { AuthCard } from "../../components/AuthCard/AuthCard";
import { Button } from "../../components/Button/Button";
import { TextField } from "../../components/TextField/TextField";
import styles from "./RegisterPage.module.css";

const MIN_PASSWORD = 8;

/** Create an account. Every new account gets the "user" role; only an admin can change it. */
export function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Quick checks for a fast answer. The server checks again: never trust the browser.
    if (!form.name.trim() || !form.email.trim()) return setError("Name and email are required.");
    if (form.password.length < MIN_PASSWORD) return setError(`Password must be at least ${MIN_PASSWORD} characters.`);

    setError("");
    setSubmitting(true);
    try {
      await register(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create an account"
      subtitle="New accounts start with the user role"
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" state={location.state}>
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {error && <Alert>{error}</Alert>}
        <TextField label="Name" name="name" autoComplete="name" value={form.name} onChange={(event) => update("name", event.target.value)} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
        />
        <TextField
          label={`Password (min. ${MIN_PASSWORD} characters)`}
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
        />
        <Button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}

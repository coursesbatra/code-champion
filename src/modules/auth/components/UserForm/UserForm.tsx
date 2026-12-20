import { useState, type FormEvent } from "react";
import { Button } from "../../../../components/ui/Button";
import type { AdminUser, Plan, UserInput } from "../../data/types";
import styles from "./UserForm.module.css";

interface UserFormProps {
  /** The user to edit, or null to add a new one. */
  user: AdminUser | null;
  plans: Plan[];
  saving: boolean;
  error: string | null;
  onSave: (input: UserInput) => void;
  onCancel: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Add or edit a user. The expiry date is start date + the plan's months (worked out by the backend). */
export function UserForm({ user, plans, saving, error, onSave, onCancel }: UserFormProps) {
  const [input, setInput] = useState<UserInput>(() => ({
    email: user?.email ?? "",
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    plan: user?.plan || plans[0]?.plan || "",
    startDate: user?.startDate || today(),
    status: user?.status ?? "active",
    role: user?.role ?? "user",
    password: "",
    phone: user?.phone ?? "",
    remarks: user?.remarks ?? "",
  }));

  const set = <K extends keyof UserInput>(key: K, value: UserInput[K]) => setInput((old) => ({ ...old, [key]: value }));

  // The plan list can arrive after the form opened: fall back to the first plan instead of sending "".
  const plan = plans.some((p) => p.plan === input.plan) ? input.plan : (plans[0]?.plan ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ ...input, plan });
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <h2>{user ? `Edit ${user.email}` : "Add a user"}</h2>

      <div className={styles.grid}>
        <label>
          First name
          <input value={input.firstName} onChange={(e) => set("firstName", e.target.value)} required />
        </label>
        <label>
          Last name
          <input value={input.lastName} onChange={(e) => set("lastName", e.target.value)} />
        </label>
        <label>
          Email
          <input
            type="email"
            value={input.email}
            onChange={(e) => set("email", e.target.value)}
            required
            disabled={Boolean(user)}
          />
        </label>
        <label>
          {user ? "New password (leave empty to keep)" : "Password"}
          <input
            type="password"
            value={input.password}
            onChange={(e) => set("password", e.target.value)}
            minLength={8}
            required={!user}
            autoComplete="new-password"
          />
        </label>
        <label>
          Phone
          <input type="tel" value={input.phone} onChange={(e) => set("phone", e.target.value)} />
        </label>
        <label>
          Plan
          <select value={plan} onChange={(e) => set("plan", e.target.value)} required disabled={plans.length === 0}>
            {plans.length === 0 && <option value="">Loading plans…</option>}
            {plans.map((p) => (
              <option key={p.plan} value={p.plan}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start date
          <input type="date" value={input.startDate} onChange={(e) => set("startDate", e.target.value)} required />
        </label>
        <label>
          Status
          <select value={input.status} onChange={(e) => set("status", e.target.value as UserInput["status"])}>
            <option value="active">Active</option>
            <option value="pending">Pending (waiting for payment)</option>
            <option value="rejected">Rejected</option>
            <option value="blocked">Blocked</option>
          </select>
        </label>
        <label>
          Role
          <select value={input.role} onChange={(e) => set("role", e.target.value as UserInput["role"])}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label className={styles.wide}>
          Remarks
          <textarea value={input.remarks} onChange={(e) => set("remarks", e.target.value)} rows={2} maxLength={500} />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button type="submit" disabled={saving || !plan}>
          {saving ? "Saving…" : user ? "Save changes" : "Add user"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

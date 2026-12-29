import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { cx } from "../../../../utils/cx";
import { UserForm } from "../../components/UserForm";
import { useAuth } from "../../context/useAuth";
import { callApi } from "../../data/api";
import { formatMoney } from "../../data/money";
import type { AdminUser, Plan, UserInput } from "../../data/types";
import styles from "./AdminPage.module.css";

type Editing = { user: AdminUser | null } | null;

function planState(user: AdminUser) {
  if (user.status === "blocked") return { label: "Blocked", className: styles.blocked };
  if (user.status === "pending") return { label: "Pending payment", className: styles.pending };
  if (user.status === "rejected") return { label: "Rejected", className: styles.blocked };
  if (user.role === "admin") return { label: "Admin", className: styles.admin };
  if (!user.expiresOn || user.expiresOn < new Date().toISOString().slice(0, 10)) {
    return { label: "Expired", className: styles.expired };
  }
  return { label: "Active", className: styles.active };
}

/**
 * Route "/admin": admins only. Every action is checked again by the backend (role = admin in the sheet),
 * so this page being public code doesn't give anyone extra power.
 */
export function AdminPage() {
  const { status, user, token, handleError } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isAdmin = status === "signedIn" && user?.role === "admin";

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await callApi<{ users: AdminUser[]; plans: Plan[]; currency: string }>("adminListUsers", {
        token: token(),
      });
      setUsers(result.users);
      setPlans(result.plans);
      setCurrency(result.currency);
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((u) => `${u.firstName} ${u.lastName} ${u.email} ${u.phone}`.toLowerCase().includes(query));
  }, [users, search]);
  const pendingCount = users.filter((u) => u.status === "pending").length;

  if (status === "checking") return <p className={styles.message}>Checking your session…</p>;
  if (status === "signedOut") return <Navigate to="/login" state={{ from: "/admin" }} replace />;
  if (!isAdmin) return <p className={styles.message}>Only admins can open this page.</p>;

  async function save(input: UserInput) {
    setSaving(true);
    setFormError(null);
    try {
      await callApi("adminSaveUser", { token: token(), isNew: !editing?.user, user: input });
      setEditing(null);
      await load();
    } catch (err) {
      handleError(err);
      setFormError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function logoutUser(email: string) {
    if (!window.confirm(`Log ${email} out on every device?`)) return;
    try {
      await callApi("adminLogoutUser", { token: token(), email });
      await load();
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not log the user out.");
    }
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Admin" }]} />
      <Card padding="lg">
        <header className={styles.head}>
          <div>
            <h1>Users</h1>
            <p>
              {users.length} users · {pendingCount} waiting for payment. Add a user after they pay, or set a signed-up
              user to Active once their payment arrives. The expiry date is worked out from the start date.
            </p>
          </div>
          <div className={styles.headActions}>
            <Button variant="secondary" onClick={() => void load()} disabled={loading}>
              Refresh
            </Button>
            <Button
              onClick={() => {
                setFormError(null);
                setEditing({ user: null });
              }}
            >
              + Add user
            </Button>
          </div>
        </header>

        {editing && (
          <UserForm
            key={editing.user?.email ?? "new"}
            user={editing.user}
            plans={plans}
            saving={saving}
            error={formError}
            onSave={(input) => void save(input)}
            onCancel={() => setEditing(null)}
          />
        )}

        <input
          className={styles.search}
          type="search"
          placeholder="Search by name, email or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Plan</th>
                <th>Price</th>
                <th>Start</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Last login</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={9}>Loading users…</td>
                </tr>
              ) : (
                shown.map((u) => {
                  const state = planState(u);
                  return (
                    <tr key={u.email}>
                      <td>
                        {u.firstName} {u.lastName}
                        {!u.hasPassword && <span className={styles.warn}> · no password</span>}
                        {u.remarks && <span className={styles.remarks}>“{u.remarks}”</span>}
                        {u.about && <span className={styles.remarks}>About: {u.about}</span>}
                      </td>
                      <td>
                        {u.email}
                        {u.phone && <span className={styles.phone}>{u.phone}</span>}
                      </td>
                      <td>{u.planLabel || (u.status === "pending" ? "Topmate course" : "–")}</td>
                      <td>
                        {u.amountDue === null ? "–" : formatMoney(u.amountDue, currency)}
                        {u.discountCode && <span className={styles.code}> · {u.discountCode}</span>}
                      </td>
                      <td>{u.startDate}</td>
                      <td>{u.expiresOn}</td>
                      <td>
                        <span className={cx(styles.badge, state.className)}>{state.label}</span>
                        {u.signedIn && <span className={styles.online}> ● online</span>}
                      </td>
                      <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : "never"}</td>
                      <td className={styles.rowActions}>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setFormError(null);
                            setEditing({ user: u });
                          }}
                        >
                          Edit
                        </Button>
                        {u.signedIn && (
                          <Button size="sm" variant="ghost" onClick={() => void logoutUser(u.email)}>
                            Log out
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

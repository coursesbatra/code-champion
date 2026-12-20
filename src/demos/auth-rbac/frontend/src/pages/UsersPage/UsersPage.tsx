import { useEffect, useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { RoleBadge } from "../../components/RoleBadge/RoleBadge";
import { PERMISSIONS, ROLES } from "../../config/roles";
import { userApi } from "../../services/userApi";
import type { Role, User } from "../../types/auth";
import styles from "./UsersPage.module.css";

/**
 * Managers see the list (users:read).
 * Admins can also change roles (users:update-role) and delete users (users:delete).
 */
export function UsersPage() {
  const { user: me, can } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    userApi
      .list()
      .then(setUsers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function changeRole(id: string, role: Role) {
    setError("");
    try {
      const updated = await userApi.updateRole(id, role);
      setUsers((prev) => prev.map((user) => (user.id === id ? updated : user)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the role.");
    }
  }

  async function deleteUser(user: User) {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
    setError("");
    try {
      await userApi.remove(user.id);
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the user.");
    }
  }

  const canEditRoles = can(PERMISSIONS.USERS_UPDATE_ROLE);
  const canDelete = can(PERMISSIONS.USERS_DELETE);

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>Users</h1>
      <p className={styles.hint}>
        {canEditRoles ? "You are an admin: you can change roles and delete users." : "Read-only: only admins can change roles."}
      </p>

      {error && <Alert>{error}</Alert>}

      {loading ? (
        <p className={styles.hint}>Loading users…</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              {canDelete && <th aria-label="Actions" />}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isMe = user.id === me?.id;
              return (
                <tr key={user.id}>
                  <td>
                    {user.name} {isMe && <span className={styles.you}>(you)</span>}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    {canEditRoles && !isMe ? (
                      <select
                        className={styles.select}
                        value={user.role}
                        onChange={(event) => changeRole(user.id, event.target.value as Role)}
                        aria-label={`Role of ${user.name}`}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <RoleBadge role={user.role} />
                    )}
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  {canDelete && (
                    <td>
                      {!isMe && (
                        <Button variant="danger" onClick={() => deleteUser(user)}>
                          Delete
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

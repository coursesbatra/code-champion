import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { PERMISSIONS } from "../../config/roles";
import { Button } from "../Button/Button";
import { RoleBadge } from "../RoleBadge/RoleBadge";
import styles from "./AppLayout.module.css";

/** Top bar for signed-in pages. Links appear only if the role may open them. */
export function AppLayout() {
  const { user, can, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <span className={styles.brand}>🔐 AuthApp</span>
        <nav className={styles.nav}>
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          {can(PERMISSIONS.USERS_READ) && (
            <NavLink to="/users" className={linkClass}>
              Users
            </NavLink>
          )}
        </nav>
        {user && (
          <div className={styles.user}>
            <span>{user.name}</span>
            <RoleBadge role={user.role} />
            <Button variant="secondary" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        )}
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

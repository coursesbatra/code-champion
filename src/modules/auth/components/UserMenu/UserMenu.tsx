import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { ButtonLink } from "../../../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import type { User } from "../../data/types";
import styles from "./UserMenu.module.css";

function initialsOf(user: User): string {
  const letters = `${user.firstName.trim().charAt(0)}${user.lastName.trim().charAt(0)}`;
  return (letters || user.email.charAt(0)).toUpperCase();
}

/** Same user, same colour: a hue picked from the email. */
function hueOf(email: string): number {
  let hash = 0;
  for (const char of email) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

function formatDate(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDay;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function daysLeft(isoDay: string): number {
  const end = new Date(`${isoDay}T23:59:59`).getTime();
  return Math.max(0, Math.ceil((end - Date.now()) / 86_400_000));
}

/** In the header: "Log in" and "Sign up", or an avatar that opens the account menu. */
export function UserMenu() {
  const { status, user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on navigation, outside click and Escape.
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (status === "checking") return <span className={styles.placeholder} aria-hidden />;
  if (status === "signedOut" || !user) {
    return (
      <div className={styles.guest}>
        {location.pathname !== "/login" && (
          <ButtonLink to="/login" state={{ from: location.pathname }} size="sm">
            Log in
          </ButtonLink>
        )}
        {location.pathname !== "/signup" && (
          <ButtonLink to="/signup" size="sm" variant="ghost" className={styles.signup}>
            Sign up
          </ButtonLink>
        )}
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  const initials = initialsOf(user);
  const avatarStyle = { "--avatar-hue": hueOf(user.email) } as CSSProperties;
  const left = isAdmin ? 0 : daysLeft(user.expiresOn);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.avatar} style={avatarStyle}>
          {initials}
          <span className={styles.online} aria-hidden />
        </span>
        <span className={styles.who}>
          <span className={styles.name}>{user.firstName}</span>
          <span className={styles.role}>{isAdmin ? "Admin" : user.planLabel || "Member"}</span>
        </span>
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className={styles.panel} role="menu">
          <div className={styles.profile}>
            <span className={`${styles.avatar} ${styles.avatarLarge}`} style={avatarStyle}>
              {initials}
            </span>
            <div className={styles.profileText}>
              <span className={styles.fullName}>
                {user.firstName} {user.lastName}
              </span>
              <span className={styles.email}>{user.email}</span>
            </div>
          </div>

          <div className={styles.plan}>
            {isAdmin ? (
              <>
                <span className={`${styles.badge} ${styles.badgeAdmin}`}>Admin</span>
                <span className={styles.planText}>Full access · session lasts 8 hours</span>
              </>
            ) : (
              <>
                <div className={styles.planRow}>
                  <span className={styles.badge}>{user.planLabel || user.plan} plan</span>
                  <span className={`${styles.daysLeft} ${left <= 7 ? styles.daysLow : ""}`}>
                    {left} {left === 1 ? "day" : "days"} left
                  </span>
                </div>
                <span className={styles.planText}>Valid until {formatDate(user.expiresOn)}</span>
              </>
            )}
          </div>

          <div className={styles.items}>
            {isAdmin && (
              <Link to="/admin" className={styles.item} role="menuitem">
                <span aria-hidden>🛡️</span> Admin panel
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin/feedback" className={styles.item} role="menuitem">
                <span aria-hidden>💬</span> Feedback and testimonials
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin/project-ideas" className={styles.item} role="menuitem">
                <span aria-hidden>💡</span> Project ideas
              </Link>
            )}
            {!isAdmin && (
              <Link to="/change-password" className={styles.item} role="menuitem">
                <span aria-hidden>🔑</span> Change password
              </Link>
            )}
            <button
              type="button"
              className={`${styles.item} ${styles.danger}`}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void logout();
              }}
            >
              <span aria-hidden>↪</span> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { Outlet } from "react-router-dom";
import { Card } from "../../../../components/ui/Card";
import { useAuth } from "../../context/useAuth";
import { MembersLock } from "../MembersLock";
import { Watermark } from "../Watermark";
import styles from "./MembersOnly.module.css";

/**
 * Layout route for members-only pages (set-up guides, OOP concepts, coding standards, HTTP status codes, SKILL files).
 * Visitors see the lock screen; members see the page with the owner's name as a watermark.
 */
export function MembersOnly() {
  const { status, user } = useAuth();

  if (status === "checking") return <Card padding="lg">Checking your membership…</Card>;
  if (status === "signedOut" || !user) {
    return (
      <MembersLock
        heading="This page is for members"
        message="Log in with your plan to open the database set-up guides, OOP concepts, coding standards, the HTTP status codes reference and the SKILL files."
      />
    );
  }

  return (
    <div className={styles.protected}>
      <Outlet />
      <Watermark text="Manohar Batra" />
    </div>
  );
}

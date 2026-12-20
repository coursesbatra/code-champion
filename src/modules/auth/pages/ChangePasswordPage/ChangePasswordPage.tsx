import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button, ButtonLink } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { useAuth } from "../../context/useAuth";
import { callApi } from "../../data/api";
import type { SignupOptions } from "../../data/types";
import styles from "./ChangePasswordPage.module.css";

const MIN_LENGTH = 8;

/**
 * Route "/change-password", two ways:
 * 1. Email + current password + new password: the backend checks that the current password matches the email,
 *    logs the user out everywhere and writes "changed password" in the AuditLog.
 * 2. Forgot the current password: message us on WhatsApp; the admin sets a new one.
 * Admin passwords can't be changed from the website (only in the sheet).
 */
export function ChangePasswordPage() {
  const { status, user, logout } = useAuth();
  const location = useLocation();
  const signedInEmail = status === "signedIn" && user ? user.email : null;
  const isAdmin = status === "signedIn" && user?.role === "admin";

  const [email, setEmail] = useState(() => (location.state as { email?: string } | null)?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  // The group link from the sheet's Settings tab; WhatsAppButton falls back to the default group.
  const [whatsappLink, setWhatsappLink] = useState("");

  useEffect(() => {
    let cancelled = false;
    callApi<SignupOptions>("signupOptions")
      .then((options) => !cancelled && setWhatsappLink(options.payment.whatsappLink))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("The new passwords don't match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("The new password must be different from the current one.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await callApi("changePassword", { email: signedInEmail ?? email, currentPassword, newPassword });
      // The backend ended every session: sign this browser out too, so the user logs in with the new password.
      if (signedInEmail) await logout();
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className={styles.page}>
        <Card padding="lg" className={styles.card}>
          <span className={styles.icon} aria-hidden>
            ✅
          </span>
          <h1>Password changed</h1>
          <p className={styles.lead}>You were logged out on every device. Log in again with your new password.</p>
          <ButtonLink to="/login">Go to log in</ButtonLink>
        </Card>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className={styles.page}>
        <Card padding="lg" className={styles.card}>
          <h1>Change password</h1>
          <p className={styles.lead}>
            Admin passwords can't be changed from the website. Open the Google Sheet, click your row in the Users tab
            and use CodeConfidence → Set password for selected user.
          </p>
          <ButtonLink to="/admin">Back to admin panel</ButtonLink>
        </Card>
      </div>
    );
  }

  const shownEmail = signedInEmail ?? email.trim();

  return (
    <div className={styles.page}>
      <Card padding="lg" className={styles.card}>
        <h1>Change password</h1>
        <p className={styles.lead}>Enter the email of your account, its current password and a new password.</p>

        <form className={styles.form} onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              value={signedInEmail ?? email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              readOnly={Boolean(signedInEmail)}
              autoFocus={!signedInEmail && !email}
            />
          </label>
          <label>
            Current password
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
              autoFocus={Boolean(signedInEmail || email)}
            />
          </label>
          <label>
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={MIN_LENGTH}
              required
            />
            <span className={styles.hint}>At least {MIN_LENGTH} characters.</span>
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={MIN_LENGTH}
              required
            />
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Change password"}
          </Button>
        </form>

        <div className={styles.forgot}>
          <p className={styles.lead}>
            If you don't remember your current password, send us a message in our WhatsApp group with the email of
            your account
            {shownEmail && (
              <>
                {" "}
                (<strong>{shownEmail}</strong>)
              </>
            )}
            . Our team sets a new password for you and shares it with you.
          </p>
          <WhatsAppButton href={whatsappLink}>Message us on WhatsApp</WhatsAppButton>
        </div>

        <p className={styles.help}>
          After the change you are logged out on every device; log in again with the new password.{" "}
          <Link to="/login">Back to log in</Link>
        </p>
      </Card>
    </div>
  );
}

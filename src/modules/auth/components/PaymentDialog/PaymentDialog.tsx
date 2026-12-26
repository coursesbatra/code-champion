import { useEffect, useRef } from "react";
import { Button } from "../../../../components/ui/Button";
import type { PaymentDetails } from "../../data/types";
import { isHttps } from "../../data/contact";
import { WhatsAppButton } from "../WhatsAppButton";
import styles from "./PaymentDialog.module.css";

interface PaymentDialogProps {
  firstName: string;
  email: string;
  /** Already formatted, e.g. "₹999". */
  amount: string;
  /** Set for people who already bought this course on Topmate: they send that payment's screenshot instead of paying. */
  topmateCourse?: string;
  payment: PaymentDetails;
  /** True while the sign-up is being saved. */
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Links from the sheet are only used if they are https:// (or, for the QR image, a path on this site). */
const isSafeImage = (url: string) => isHttps(url) || /^\/(?!\/)/.test(url);

/**
 * Step 2 of sign-up: how to pay (UPI QR code, WhatsApp group for the screenshot).
 * Nothing is saved until the user presses Confirm; Cancel goes back to the form with everything still filled in.
 */
export function PaymentDialog({
  firstName,
  email,
  amount,
  topmateCourse,
  payment,
  busy,
  error,
  onCancel,
  onConfirm,
}: PaymentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal() gives the backdrop, keeps focus inside and closes on Escape (→ onCancel below).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="payment-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <button type="button" className={styles.close} onClick={onCancel} disabled={busy} aria-label="Close">
        ✕
      </button>

      <div className={styles.head}>
        <span className={styles.check} aria-hidden>
          ✓
        </span>
        <h2 id="payment-title">Almost done, {firstName}!</h2>
        <p>Complete these steps, then press Confirm to send your details and activate your access.</p>
      </div>

      <ol className={styles.steps}>
        {!topmateCourse && (
          <li>
            <span className={styles.number}>1</span>
            <div className={styles.stepBody}>
              <p>
                <strong>Pay {amount}</strong> by scanning this QR code with any UPI app.
              </p>
              {isSafeImage(payment.qrUrl) && (
                <div className={styles.qr}>
                  <img src={payment.qrUrl} alt={`UPI QR code${payment.upiId ? ` for ${payment.upiId}` : ""}`} />
                </div>
              )}
              {payment.upiId && (
                <p className={styles.upi}>
                  UPI ID: <strong>{payment.upiId}</strong>
                </p>
              )}
            </div>
          </li>
        )}
        <li>
          <span className={styles.number}>{topmateCourse ? 1 : 2}</span>
          <div className={styles.stepBody}>
            <p>
              {topmateCourse ? (
                <>
                  <strong>Send your Topmate payment screenshot</strong> for the {topmateCourse} in our WhatsApp group.
                </>
              ) : (
                <strong>Once payment is done, send the screenshot in our WhatsApp group.</strong>
              )}
            </p>
            <WhatsAppButton href={payment.whatsappLink} />
          </div>
        </li>
        <li>
          <span className={styles.number}>{topmateCourse ? 2 : 3}</span>
          <div className={styles.stepBody}>
            <p>
              <strong>Our team verifies your payment</strong> and activates your access within 24 hours. Then log in
              with <strong>{email}</strong> and your password.
            </p>
          </div>
        </li>
      </ol>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={busy}>
          {busy ? "Saving…" : "Confirm"}
        </Button>
      </div>
    </dialog>
  );
}

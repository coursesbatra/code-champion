import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { cx } from "../../../../utils/cx";
import { useAuth } from "../../../auth";
import { FeedbackForm } from "../../components/FeedbackForm";
import { FEEDBACK_OPTIONS } from "../../data/options";
import type { FeedbackType } from "../../data/types";
import styles from "./FeedbackPage.module.css";

/** Route "/feedback" (members only): choose one of two cards, then write the message. It is saved in the Feedback tab. */
export function FeedbackPage() {
  const { status } = useAuth();
  const [type, setType] = useState<FeedbackType | null>(null);
  const [sent, setSent] = useState(false);
  const option = FEEDBACK_OPTIONS.find((o) => o.type === type);

  if (status === "checking") return <p className={styles.message}>Checking your session…</p>;
  if (status === "signedOut") return <Navigate to="/login" state={{ from: "/feedback" }} replace />;

  function choose(next: FeedbackType | null) {
    setType(next);
    setSent(false);
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Feedback" }]} />
      <div className={styles.page}>
        <h1>Feedback</h1>
        <p className={styles.lead}>What would you like to send?</p>

        <div className={styles.options}>
          {FEEDBACK_OPTIONS.map((o) => (
            <button
              key={o.type}
              type="button"
              className={cx(styles.option, o.type === type && styles.selected)}
              aria-pressed={o.type === type}
              onClick={() => choose(o.type)}
            >
              <span className={styles.icon} aria-hidden>
                {o.icon}
              </span>
              <span className={styles.title}>{o.title}</span>
              <span className={styles.description}>{o.description}</span>
            </button>
          ))}
        </div>

        {option && (
          <Card padding="lg">
            {sent ? (
              <div className={styles.sent} role="status">
                <h2>Thank you!</h2>
                <p>{option.thanks}</p>
                <Button variant="secondary" onClick={() => choose(null)}>
                  Send another message
                </Button>
              </div>
            ) : (
              // Not keyed by type: switching cards keeps what was typed.
              <FeedbackForm option={option} onSent={() => setSent(true)} />
            )}
          </Card>
        )}
      </div>
    </>
  );
}

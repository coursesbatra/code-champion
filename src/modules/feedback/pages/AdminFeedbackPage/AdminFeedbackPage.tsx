import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Badge } from "../../../../components/ui/Badge";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { callApi, useAuth } from "../../../auth";
import { TestimonialControls } from "../../components/TestimonialControls";
import type { FeedbackItem, FeedbackType } from "../../data/types";
import styles from "./AdminFeedbackPage.module.css";

const FILTERS: { type: FeedbackType | "all"; label: string }[] = [
  { type: "all", label: "All" },
  { type: "feedback", label: "Feedback" },
  { type: "testimonial", label: "Testimonials" },
];

/** Route "/admin/feedback": every message of the Feedback tab, newest first. The backend checks the admin role again. */
export function AdminFeedbackPage() {
  const { status, user, token, handleError } = useAuth();
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [filter, setFilter] = useState<FeedbackType | "all">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = status === "signedIn" && user?.role === "admin";

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await callApi<{ items: FeedbackItem[] }>("adminListFeedback", { token: token() });
      // Defaults: a backend deployed before testimonials could be shown sends no company and show.
      setItems(result.items.map((item) => ({ ...item, company: item.company ?? "", show: item.show ?? false })));
    } catch (err) {
      handleError(err);
      setError(err instanceof Error ? err.message : "Could not load the messages.");
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  const replaceItem = (next: FeedbackItem) =>
    setItems((current) => current && current.map((item) => (item.id === next.id ? next : item)));

  if (status === "checking") return <p className={styles.message}>Checking your session…</p>;
  if (status === "signedOut") return <Navigate to="/login" state={{ from: "/admin/feedback" }} replace />;
  if (!isAdmin) return <p className={styles.message}>Only admins can open this page.</p>;

  const ofType = (type: FeedbackType | "all") => (items ?? []).filter((item) => type === "all" || item.type === type);
  const shown = ofType(filter);

  return (
    <>
      <Breadcrumb
        items={[{ label: "Languages", to: "/" }, { label: "Admin", to: "/admin" }, { label: "Feedback" }]}
      />
      <Card padding="lg">
        <header className={styles.head}>
          <div>
            <h1>Feedback and testimonials</h1>
            <p>
              Newest first. Choose the testimonials visitors see on the Testimonials page here, or with the "show" column
              in the Feedback tab of the Google Sheet.
            </p>
          </div>
          <Button variant="secondary" onClick={() => void load()} disabled={loading}>
            Refresh
          </Button>
        </header>

        <div className={styles.filters}>
          {FILTERS.map((f) => (
            <Button
              key={f.type}
              size="sm"
              variant={f.type === filter ? "primary" : "secondary"}
              aria-pressed={f.type === filter}
              onClick={() => setFilter(f.type)}
            >
              {f.label}
              {items && ` (${ofType(f.type).length})`}
            </Button>
          ))}
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {!items && loading && <p className={styles.message}>Loading messages…</p>}
        {items && shown.length === 0 && <p className={styles.message}>No messages yet.</p>}

        <ul className={styles.list}>
          {shown.map((item) => (
            <li key={item.id} className={styles.item}>
              <div className={styles.meta}>
                <Badge variant={item.type === "testimonial" ? "primary" : "muted"}>
                  {item.type === "testimonial" ? "Testimonial" : "Feedback"}
                </Badge>
                {item.show && <Badge>On website</Badge>}
                <strong>{item.name}</strong>
                <a href={`mailto:${item.email}`}>{item.email}</a>
                {item.time && <time dateTime={item.time}>{new Date(item.time).toLocaleString()}</time>}
              </div>
              <p className={styles.text}>{item.message}</p>
              {item.type === "testimonial" && (
                // The company in the key refills the box when Refresh brings a value changed in the sheet.
                <TestimonialControls key={item.company} item={item} onSaved={replaceItem} />
              )}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

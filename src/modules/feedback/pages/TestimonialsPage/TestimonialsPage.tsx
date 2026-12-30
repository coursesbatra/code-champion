import { useCallback, useEffect, useState } from "react";
import { Breadcrumb } from "../../../../components/Breadcrumb";
import { Button } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { callApi } from "../../../auth";
import type { Testimonial } from "../../data/types";
import styles from "./TestimonialsPage.module.css";

/** Route "/testimonials" (public): the testimonials an admin chose to show, as cards. */
export function TestimonialsPage() {
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const result = await callApi<{ items: Testimonial[] }>("testimonials");
      setItems(result.items);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "Testimonials" }]} />
      <h1 className={styles.title}>Testimonials</h1>
      <p className={styles.lead}>What our learners say about CodeConfidence.</p>

      {failed && (
        <div className={styles.message} role="alert">
          <p>Could not load the testimonials.</p>
          <Button variant="secondary" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      )}
      {!items && !failed && <p className={styles.message}>Loading testimonials…</p>}
      {items?.length === 0 && <p className={styles.message}>No testimonials yet.</p>}

      {items && items.length > 0 && (
        <ul className={styles.grid}>
          {items.map((item, index) => (
            <li key={index}>
              <Card className={styles.card}>
                <blockquote className={styles.text}>{item.message}</blockquote>
                <div className={styles.author}>
                  <strong>{item.name}</strong>
                  {item.company && <span>{item.company}</span>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

import { useState } from "react";
import { useApi } from "../../hooks/useApi";
import type { ReviewPage } from "../../types/review";
import { Alert } from "../Alert/Alert";
import { Pagination } from "../Pagination/Pagination";
import { ReviewForm } from "../ReviewForm/ReviewForm";
import styles from "./Reviews.module.css";

/**
 * Ratings & reviews: the summary, one page of reviews and the form.
 * After a new review, "version" changes the URL, so useApi loads the list (and the new average) again.
 */
export function Reviews({ slug }: { slug: string }) {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const { data, error } = useApi<ReviewPage>(`/products/${encodeURIComponent(slug)}/reviews?page=${page}&v=${version}`);

  return (
    <section className={styles.reviews}>
      <h2>Ratings & reviews</h2>
      {error && <Alert>{error}</Alert>}
      {data && (
        <>
          <p className={styles.summary}>
            <span className={styles.average}>{data.rating.toFixed(1)} ★</span> from{" "}
            {data.ratingCount.toLocaleString("en-IN")} ratings
          </p>
          {data.items.length === 0 && <p>No reviews yet. Be the first!</p>}
          <ul className={styles.list}>
            {data.items.map((review) => (
              <li key={review.id}>
                <p className={styles.title}>
                  <span className={styles.badge}>{review.rating} ★</span> {review.title}
                </p>
                <p className={styles.comment}>{review.comment}</p>
                <p className={styles.meta}>
                  {review.name} · {new Date(review.createdAt).toLocaleDateString("en-IN")}
                </p>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      <ReviewForm
        slug={slug}
        onAdded={() => {
          setPage(1); // newest first, so the new review is on page 1
          setVersion((v) => v + 1);
        }}
      />
    </section>
  );
}

import { Button } from "../Button/Button";
import styles from "./Pagination.module.css";

interface PaginationProps {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  onPageChange: (page: number) => void;
  /** Called when the user points at Next, so the page can load early. */
  onNextPageHover: () => void;
}

/** Previous / Next buttons. */
export function Pagination({
  page,
  totalPages,
  hasNextPage,
  onPageChange,
  onNextPageHover,
}: PaginationProps) {
  return (
    <nav className={styles.pagination} aria-label="Pages">
      <Button variant="secondary" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {totalPages}
      </span>
      <Button
        variant="secondary"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
        onMouseEnter={onNextPageHover}
        onFocus={onNextPageHover}
      >
        Next
      </Button>
    </nav>
  );
}

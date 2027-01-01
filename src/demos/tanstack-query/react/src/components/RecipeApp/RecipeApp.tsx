import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { mealPageQueryOptions } from "../../queries/mealQueries";
import { Button } from "../Button/Button";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import { MealDetails } from "../MealDetails/MealDetails";
import { MealGrid } from "../MealGrid/MealGrid";
import { MealSearchForm } from "../MealSearchForm/MealSearchForm";
import { Pagination } from "../Pagination/Pagination";
import styles from "./RecipeApp.module.css";

/**
 * useState holds what the user chose (page, search, open recipe).
 * TanStack Query holds what the server sent (the meals).
 */
export function RecipeApp() {
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [selectedMealId, setSelectedMealId] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const {
    data: mealPage,
    isPending, // no data yet: the first load
    isFetching, // a request is running, also in the background
    isError,
    error,
    refetch,
  } = useQuery(mealPageQueryOptions(page, searchText));

  const hasNextPage = mealPage !== undefined && page < mealPage.totalPages;

  function searchMeals(newSearchText: string) {
    setSearchText(newSearchText);
    setPage(1); // a new search starts at the first page
  }

  /** Loads the next page into the cache before the user clicks. Does nothing if it is already fresh. */
  function prefetchNextPage() {
    if (hasNextPage) queryClient.prefetchQuery(mealPageQueryOptions(page + 1, searchText));
  }

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Recipe Finder</h1>

      {selectedMealId !== null ? (
        <MealDetails mealId={selectedMealId} onBack={() => setSelectedMealId(null)} />
      ) : (
        <>
          <MealSearchForm onSearch={searchMeals} />

          <div className={styles.statusBar}>
            <span role="status">
              {isFetching ? "Loading…" : mealPage ? `${mealPage.totalItems} meals` : ""}
            </span>
            <Button variant="secondary" disabled={isFetching} onClick={() => refetch()}>
              Refresh
            </Button>
          </div>

          {isPending && <p>Loading recipes…</p>}
          {isError && <ErrorMessage message={error.message} onRetry={() => refetch()} />}

          {mealPage && (
            <>
              <MealGrid meals={mealPage.data} onSelectMeal={setSelectedMealId} />
              {mealPage.totalPages > 1 && (
                <Pagination
                  page={page}
                  totalPages={mealPage.totalPages}
                  hasNextPage={hasNextPage}
                  onPageChange={setPage}
                  onNextPageHover={prefetchNextPage}
                />
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}

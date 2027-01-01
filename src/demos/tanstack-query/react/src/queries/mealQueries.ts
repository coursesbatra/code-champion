import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchMealPage, fetchMealRecipe } from "../services/mealApi";

// Each function pairs a queryKey (the name in the cache) with a queryFn (how to get the data).
// useQuery and prefetchQuery share them, so the key is always the same.

/** One page of recipe cards. A different page or search text is a different cache entry. */
export function mealPageQueryOptions(page: number, searchText: string) {
  return queryOptions({
    queryKey: ["meals", "page", { page, searchText }],
    queryFn: ({ signal }) => fetchMealPage(page, searchText, signal),
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  });
}

/** One full recipe. */
export function mealRecipeQueryOptions(mealId: number) {
  return queryOptions({
    queryKey: ["meals", "recipe", mealId],
    queryFn: ({ signal }) => fetchMealRecipe(mealId, signal),
  });
}

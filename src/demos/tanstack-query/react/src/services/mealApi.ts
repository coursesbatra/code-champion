import type { MealPage, MealRecipe } from "../types/meal";

const API_URL = import.meta.env.VITE_API_URL ?? "https://api.freeapi.app/api/v1";
const MEALS_PER_PAGE = 12;

/** An error that remembers the HTTP status code, e.g. 404. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/**
 * Sends one GET request to FreeAPI and returns the useful part of the answer.
 * FreeAPI wraps every answer: { statusCode, data, message, success }. We only return `data`.
 * `signal` lets TanStack Query cancel the request when nobody needs it any more.
 */
async function fetchFromFreeApi<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { signal });
  } catch (error) {
    if (signal.aborted) throw error; // cancelled on purpose, not a real problem
    throw new Error("Cannot reach FreeAPI. Check your internet connection, or try again later.");
  }

  const body = await response.json().catch(() => null);

  // fetch does not throw for 404 or 500, so we do it ourselves. TanStack Query needs an error to show one.
  if (!response.ok || !body) {
    throw new ApiError(response.status, body?.message ?? `Request failed with status ${response.status}.`);
  }
  return body.data as T;
}

/** Gets one page of recipe cards. An empty searchText returns all meals. */
export function fetchMealPage(page: number, searchText: string, signal: AbortSignal): Promise<MealPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(MEALS_PER_PAGE),
    inc: "id,strMeal,strCategory,strArea,strMealThumb", // only the fields a card needs
  });
  if (searchText) params.set("query", searchText);
  return fetchFromFreeApi<MealPage>(`/public/meals?${params}`, signal);
}

/** Gets one full recipe. */
export function fetchMealRecipe(mealId: number, signal: AbortSignal): Promise<MealRecipe> {
  return fetchFromFreeApi<MealRecipe>(`/public/meals/${mealId}`, signal);
}

import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../services/productApi";

const ONE_MINUTE = 60 * 1000;
const MAX_RETRIES = 2;

/** Retries connection problems and 5xx errors. A 4xx error (e.g. 404) gives the same answer every time. */
function shouldRetryRequest(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < MAX_RETRIES;
}

/** Holds the cache and the default settings for every query in the app. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: ONE_MINUTE, // for one minute, use the cached data without asking the API again
      retry: shouldRetryRequest,
    },
  },
});

import type { RouteObject } from "react-router-dom";
import { AdminFeedbackPage } from "./pages/AdminFeedbackPage";
import { FeedbackPage } from "./pages/FeedbackPage";

/**
 * Routes of the feedback module:
 * /feedback       → send feedback or a testimonial (logged-in members only)
 * /admin/feedback → read them (admins only; checked again by the backend)
 */
export const feedbackRoutes: RouteObject[] = [
  { path: "feedback", element: <FeedbackPage /> },
  { path: "admin/feedback", element: <AdminFeedbackPage /> },
];

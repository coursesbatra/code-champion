import type { RouteObject } from "react-router-dom";
import { AdminFeedbackPage } from "./pages/AdminFeedbackPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { TestimonialsPage } from "./pages/TestimonialsPage";

/**
 * Routes of the feedback module:
 * /feedback       → send feedback or a testimonial (logged-in members only)
 * /testimonials   → the testimonials chosen by an admin (public)
 * /admin/feedback → read them, choose the public testimonials (admins only; checked again by the backend)
 */
export const feedbackRoutes: RouteObject[] = [
  { path: "feedback", element: <FeedbackPage /> },
  { path: "testimonials", element: <TestimonialsPage /> },
  { path: "admin/feedback", element: <AdminFeedbackPage /> },
];

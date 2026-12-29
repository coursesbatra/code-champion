export type FeedbackType = "feedback" | "testimonial";

/** One row of the Feedback tab, as the backend (apps-script/Code.gs → adminListFeedback_) returns it. */
export interface FeedbackItem {
  /** The sheet row. */
  id: number;
  /** ISO date and time, or "" if the cell was emptied. */
  time: string;
  type: FeedbackType;
  name: string;
  email: string;
  message: string;
}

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
  /** Testimonials only: the company shown under the name, or "". */
  company: string;
  /** Testimonials only: true = on the public Testimonials page. */
  show: boolean;
}

/** A testimonial chosen by an admin, as visitors see it (apps-script/Code.gs → testimonials_). */
export interface Testimonial {
  name: string;
  company: string;
  message: string;
}

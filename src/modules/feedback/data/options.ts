import type { FeedbackType } from "./types";

export interface FeedbackOption {
  type: FeedbackType;
  icon: string;
  title: string;
  description: string;
  /** Label and placeholder of the message box. */
  label: string;
  placeholder: string;
  submit: string;
  thanks: string;
}

/** The two cards of the feedback page. */
export const FEEDBACK_OPTIONS: FeedbackOption[] = [
  {
    type: "feedback",
    icon: "💬",
    title: "Send feedback",
    description: "Tell us what is unclear, broken or missing, or suggest something new.",
    label: "Your feedback",
    placeholder: "What could be better?",
    submit: "Send feedback",
    thanks: "Your feedback was sent to our team.",
  },
  {
    type: "testimonial",
    icon: "⭐",
    title: "Send testimonial",
    description: "Tell us how CodeConfidence helped you learn.",
    label: "Your testimonial",
    placeholder: "What did you learn or build, and how did it help you?",
    submit: "Send testimonial",
    thanks: "Your testimonial was sent to our team.",
  },
];

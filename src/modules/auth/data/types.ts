/** The signed-in user, as the backend (apps-script/Code.gs → publicUser_) returns it. */
export interface User {
  email: string;
  firstName: string;
  lastName: string;
  role: "user" | "admin";
  /** "3M", "6M" or "1Y". */
  plan: string;
  planLabel: string;
  /** Last day of the plan, "yyyy-mm-dd". */
  expiresOn: string;
  sessionExpiresAt: string;
}

/** One row of the admin users list. */
export interface AdminUser extends User {
  /** "pending": signed up, waiting for payment; "rejected": sign-up turned down. Neither can log in. */
  status: "active" | "pending" | "rejected" | "blocked";
  startDate: string;
  lastLogin: string;
  hasPassword: boolean;
  signedIn: boolean;
  /** What the user has to pay (set by the sign-up form), or null for users added by the admin. */
  amountDue: number | null;
  discountCode: string;
  phone: string;
  remarks: string;
  /** "Tell me about yourself" from the sign-up form. Missing on an older backend. */
  about?: string;
}

export interface Plan {
  plan: string;
  months: number;
  label: string;
  /** From the Plans tab; null = not offered on the sign-up form. */
  price: number | null;
  /** The old, higher price, shown struck through; null or missing = no slashed price. */
  originalPrice?: number | null;
}

/** What the admin form sends to adminSaveUser. */
export interface UserInput {
  email: string;
  firstName: string;
  lastName: string;
  plan: string;
  startDate: string;
  status: "active" | "pending" | "rejected" | "blocked";
  role: "user" | "admin";
  password: string;
  phone: string;
  remarks: string;
}

/** Where to pay, from the Settings tab of the sheet. */
export interface PaymentDetails {
  upiId: string;
  /** "/payment-qr.png" (public/ folder) or an https:// link. */
  qrUrl: string;
  /** WhatsApp group invite link, or "" (then the button is hidden). */
  whatsappLink: string;
}

/** signupOptions: what the sign-up form can offer (Plans + Settings tabs of the sheet). */
export interface SignupOptions {
  open: boolean;
  currency: string;
  payment: PaymentDetails;
  plans: (Plan & { price: number })[];
  /** Course sold on Topmate, for "Already bought … from Topmate". Missing on an older backend. */
  courseName?: string;
}

/** quote: a plan's price with an optional discount code, worked out by the backend. */
export interface Quote {
  plan: string;
  label: string;
  price: number;
  discount: number;
  total: number;
  currency: string;
  /** The discount code that was applied, or "". */
  code: string;
}

/** What the sign-up form sends to signup. */
export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  plan: string;
  code: string;
  remarks: string;
  /** "Tell me about yourself" (required): experience, tech stack, company, location, package. */
  about: string;
  /** True: already bought the course on Topmate, so no plan and nothing to pay. */
  courseAccess: boolean;
}

export interface SignupResult {
  email: string;
  planLabel: string;
  total: number;
  currency: string;
}

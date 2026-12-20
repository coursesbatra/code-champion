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
  status: "active" | "blocked";
  startDate: string;
  lastLogin: string;
  hasPassword: boolean;
  signedIn: boolean;
}

export interface Plan {
  plan: string;
  months: number;
  label: string;
}

/** What the admin form sends to adminSaveUser. */
export interface UserInput {
  email: string;
  firstName: string;
  lastName: string;
  plan: string;
  startDate: string;
  status: "active" | "blocked";
  role: "user" | "admin";
  password: string;
}

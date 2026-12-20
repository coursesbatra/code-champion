import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button, ButtonLink } from "../../../../components/ui/Button";
import { Card } from "../../../../components/ui/Card";
import { cx } from "../../../../utils/cx";
import { PaymentDialog } from "../../components/PaymentDialog";
import { useAuth } from "../../context/useAuth";
import { callApi } from "../../data/api";
import { formatMoney } from "../../data/money";
import type { Quote, SignupInput, SignupOptions, SignupResult } from "../../data/types";
import styles from "./SignupPage.module.css";

/**
 * Route "/signup": the same details as the admin's "Add a user" form, plus phone, remarks, a plan with its price
 * and a discount code. Plans, prices, discount codes, currency and payment details come from the Google Sheet
 * (apps-script/Code.gs).
 *
 * 1. Form → "Continue to payment" (nothing is saved yet)
 * 2. Payment dialog (UPI QR, WhatsApp group) → Cancel goes back to the form, Confirm saves the user as "pending"
 * 3. "Request received" → the user can log in once the admin marks the account active after checking the payment
 */
export function SignupPage() {
  const { status } = useAuth();
  const [options, setOptions] = useState<SignupOptions | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [input, setInput] = useState<SignupInput>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    plan: "",
    code: "",
    remarks: "",
  });
  const [quote, setQuote] = useState<Quote | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<SignupResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    callApi<SignupOptions>("signupOptions")
      .then((result) => {
        if (cancelled) return;
        setOptions(result);
        // Pre-select the middle plan (6 months by default), or the only one.
        const plans = result.plans;
        setInput((old) => ({ ...old, plan: plans[Math.floor((plans.length - 1) / 2)]?.plan ?? "" }));
      })
      .catch((err) => !cancelled && setLoadError(err instanceof Error ? err.message : "Could not load the plans."));
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "signedIn") return <Navigate to="/" replace />;

  const set = <K extends keyof SignupInput>(key: K, value: SignupInput[K]) => setInput((old) => ({ ...old, [key]: value }));
  const plan = options?.plans.find((p) => p.plan === input.plan);
  // The applied code's quote only counts for the plan it was worked out for.
  const applied = quote && quote.plan === input.plan ? quote : null;
  const currency = options?.currency ?? "USD";

  async function applyCode(planCode: string, code: string) {
    if (!code.trim()) return;
    setCodeBusy(true);
    setCodeError(null);
    try {
      setQuote(await callApi<Quote>("quote", { plan: planCode, code }));
    } catch (err) {
      setQuote(null);
      setCodeError(err instanceof Error ? err.message : "Could not check the code.");
    } finally {
      setCodeBusy(false);
    }
  }

  function choosePlan(planCode: string) {
    set("plan", planCode);
    // A code can be limited to some plans: check it again for the new plan.
    if (quote) void applyCode(planCode, quote.code);
  }

  function removeCode() {
    setQuote(null);
    setCodeError(null);
    set("code", "");
  }

  /** "Continue to payment": the browser has checked the fields (required, email, minLength…). */
  function continueToPayment(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPaying(true);
  }

  /** "Confirm" in the payment dialog: saves the user in the sheet with status "pending". */
  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      // Only send a code that was applied: a typed but unchecked code would be a surprise at the end.
      setDone(await callApi<SignupResult>("signup", { ...input, code: applied?.code ?? "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-up failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className={styles.page}>
        <Card padding="lg" className={styles.card}>
          <span className={styles.doneIcon} aria-hidden>
            🎉
          </span>
          <h1>Request received!</h1>
          <p className={styles.lead}>
            Thanks, {input.firstName}. Your <strong>{done.planLabel}</strong> plan request (
            <strong>{formatMoney(done.total, done.currency)}</strong>) is waiting for payment verification.
          </p>
          <p className={styles.notice}>
            If you haven't yet, send the payment screenshot in our WhatsApp group. Our team activates your access
            within 24 hours.
          </p>
          <p className={styles.help}>
            Then log in with <strong>{done.email}</strong> and your password.
          </p>
          <ButtonLink to="/login">Go to log in</ButtonLink>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Card padding="lg" className={styles.card}>
        <h1>Sign up</h1>
        <p className={styles.lead}>Pick a plan and create your account. Every plan unlocks all lessons.</p>

        {loadError && <p className={styles.error}>{loadError}</p>}
        {!options && !loadError && <p className={styles.help}>Loading plans…</p>}
        {options && !options.open && <p className={styles.notice}>Sign-up is closed right now. Please contact us.</p>}
        {options?.open && options.plans.length === 0 && <p className={styles.notice}>No plans are on sale right now.</p>}

        {options?.open && options.plans.length > 0 && (
          <form className={styles.form} onSubmit={continueToPayment}>
            <fieldset className={styles.plans}>
              <legend>Plan</legend>
              {options.plans.map((p) => (
                <label key={p.plan} className={cx(styles.plan, p.plan === input.plan && styles.planActive)}>
                  <input
                    type="radio"
                    name="plan"
                    value={p.plan}
                    checked={p.plan === input.plan}
                    onChange={() => choosePlan(p.plan)}
                  />
                  <span className={styles.planLabel}>{p.label}</span>
                  <span className={styles.planPrice}>{formatMoney(p.price, currency)}</span>
                  <span className={styles.planMonthly}>{formatMoney(p.price / p.months, currency)} / month</span>
                </label>
              ))}
            </fieldset>

            <div className={styles.grid}>
              <label>
                First name
                <input
                  value={input.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  autoComplete="given-name"
                  required
                />
              </label>
              <label>
                Last name
                <input value={input.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={input.email}
                  onChange={(e) => set("email", e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  value={input.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+91 98765 43210"
                  pattern="\+?[0-9 \-]{7,20}"
                  title="Digits, with the country code, e.g. +91 98765 43210"
                  autoComplete="tel"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={input.password}
                  onChange={(e) => set("password", e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>
              <label className={styles.wide}>
                Remarks <span className={styles.optional}>(optional)</span>
                <textarea
                  value={input.remarks}
                  onChange={(e) => set("remarks", e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Anything we should know? e.g. which language you want to start with"
                />
              </label>
            </div>

            <div className={styles.code}>
              <label htmlFor="discount-code">Discount code</label>
              {applied ? (
                <div className={styles.codeApplied}>
                  <span>
                    <strong>{applied.code}</strong> applied: −{formatMoney(applied.discount, currency)}
                  </span>
                  <Button size="sm" variant="ghost" onClick={removeCode}>
                    Remove
                  </Button>
                </div>
              ) : (
                <div className={styles.codeRow}>
                  <input
                    id="discount-code"
                    value={input.code}
                    onChange={(e) => {
                      set("code", e.target.value.toUpperCase());
                      setCodeError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void applyCode(input.plan, input.code);
                      }
                    }}
                    placeholder="Optional"
                    autoComplete="off"
                  />
                  <Button
                    variant="secondary"
                    onClick={() => void applyCode(input.plan, input.code)}
                    disabled={codeBusy || !input.code.trim()}
                  >
                    {codeBusy ? "Checking…" : "Apply"}
                  </Button>
                </div>
              )}
              {codeError && <span className={styles.codeError}>{codeError}</span>}
            </div>

            {plan && (
              <dl className={styles.summary}>
                <dt>{plan.label} plan</dt>
                <dd>{formatMoney(plan.price, currency)}</dd>
                {applied && applied.discount > 0 && (
                  <>
                    <dt>Discount ({applied.code})</dt>
                    <dd>−{formatMoney(applied.discount, currency)}</dd>
                  </>
                )}
                <dt className={styles.total}>Total</dt>
                <dd className={styles.total}>{formatMoney(applied ? applied.total : plan.price, currency)}</dd>
              </dl>
            )}

            <Button type="submit" disabled={codeBusy || !plan}>
              Continue to payment
            </Button>
          </form>
        )}

        {paying && options && plan && (
          <PaymentDialog
            firstName={input.firstName.trim()}
            email={input.email.trim().toLowerCase()}
            amount={formatMoney(applied ? applied.total : plan.price, currency)}
            payment={options.payment}
            busy={busy}
            error={error}
            onCancel={() => {
              setPaying(false);
              setError(null);
            }}
            onConfirm={() => void confirm()}
          />
        )}

        <p className={styles.help}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </Card>
    </div>
  );
}

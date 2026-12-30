# Deployment: Netlify (website) + Google Sheet (database)

The website is a static React app hosted on **Netlify**. The only backend is **Google Apps Script**
([apps-script/Code.gs](apps-script/Code.gs)), and it uses a **Google Sheet** as the database. You don't need a server.

```
Browser ──► Netlify (static files: index.html, JS, encrypted lessons/*.bin)
   │
   └──POST {action,...}──► Apps Script web app (/exec) ──► Google Sheet (Users, Plans, Discounts, Settings, AuditLog)
```

You will need:

- a Google account (a personal Gmail is best: Workspace admins sometimes block public web apps),
- a Netlify account connected to the GitHub/GitLab repo,
- Node 22 on your machine (only to create the key and to test the build).

---

## 1. Create the lesson key (one time)

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep this 44-character value. It is your `LESSON_KEY`, and it goes in **two places**: Apps Script (step 2) and
Netlify (step 4). If the two values are different, members can log in but the lessons won't open.

> Never commit it. `.env`, `.env.*` and `*.local` are already ignored by git.

---

## 2. Set up the Google Sheet + Apps Script

1. Create a new Google Sheet (for example, "CodeConfidence members").
2. **Extensions → Apps Script**. Delete everything in `Code.gs` and paste in the whole of
   [apps-script/Code.gs](apps-script/Code.gs). Save.
3. **Project Settings (⚙) → Script Properties → Add script property**:
   - `LESSON_KEY` = the value from step 1.
   - (`SESSION_SECRET` is created for you in the next step.)
4. Reload the Sheet. A **CodeConfidence** menu appears. Run **CodeConfidence → 1. Set up sheets**.
   Accept the permission prompt the first time.
   This creates the tabs Users, Plans, Discounts, Settings, AuditLog, Feedback, ProjectIdeas and the read-only
   Pending / Active / Expired / Rejected Users views, plus `SESSION_SECRET`. You can run it again safely.
5. **Add yourself as admin.** In the **Users** tab, add a row with your `email`, `status` = `active` and
   `role` = `admin`. Select a cell in that row and run **CodeConfidence → Set password for selected user**.
6. Check the **Settings** tab: `currency`, `signup_open`, `upi_id`, `payment_qr_url`, `whatsapp_link`, `topmate_course` (course name in "Already bought … from Topmate").
   Check prices in the **Plans** tab (`original_price` is optional: a higher old price, shown struck through) and codes in the **Discounts** tab. The website reads them on every
   request, so you can change them at any time without redeploying.

### Deploy the web app

7. **Deploy → New deployment → ⚙ Select type → Web app**:
   - **Execute as:** Me
   - **Who has access:** **Anyone** ← if this is set to anything else, every request fails with **401 Unauthorized**
8. Click **Deploy** and copy the **Web app URL** (it ends with `/exec`). This is your `VITE_APPS_SCRIPT_URL`.

**Check:** open the `/exec` URL in a private browser window. If you get a Google sign-in page, the access setting
is wrong (go back to step 7).

### Updating Code.gs later

Paste in the new code, then go to **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**.
Editing the existing deployment keeps the same `/exec` URL, so you don't have to change anything on Netlify.
If you click *New deployment* instead, you get a **new URL**, and Netlify has to be updated (step 4) and rebuilt.

---

## 3. Netlify build settings

[netlify.toml](netlify.toml) in the repo already contains:

| Setting | Value |
|---|---|
| Build command | `npm run build` (type-check, build and encrypt lessons into `dist/lessons/*.bin`) |
| Publish directory | `dist` |
| Node version | 22 |
| SPA redirect | `/*` → `/index.html` (200), so that `/learn/...`, `/login` and `/admin` work on refresh |

Netlify serves real files such as `lessons/*.bin`, `lessons/manifest.json` and `payment-qr.png` directly. The
redirect only applies to paths where no file exists.

---

## 4. Create the Netlify site

1. Netlify → **Add new site → Import an existing project** → pick the repo, branch `main`.
   Netlify reads its build settings from `netlify.toml`.
2. **Site configuration → Environment variables → Add a variable** (before the first build):

   | Key | Value | Notes |
   |---|---|---|
   | `VITE_APPS_SCRIPT_URL` | `https://script.google.com/macros/s/.../exec` | built into the JS bundle (it's public, which is fine) |
   | `LESSON_KEY` | the same value as in Script Properties | mark it **Contains secret values**; scope: **Builds** |

3. **Deploy site**. The build **fails on purpose** if `LESSON_KEY` is missing or isn't 32 bytes, because
   without it the paid lessons would be published unencrypted.

> Vite builds environment variables into the bundle **at build time**. After you change either variable, go to
> **Deploys → Trigger deploy → Clear cache and deploy site**.

---

## 5. Test the live site

1. Open the Netlify URL. The catalog on `/` loads without logging in.
2. Open a deep link such as `/login` directly, or refresh on a lesson page. It must not show a Netlify 404
   (if it does, the redirect is missing).
3. Log in with your admin account → open `/admin` → the users from the Sheet are listed.
4. Open a lesson. It decrypts and shows. (If you see an error here, the `LESSON_KEY` values are probably
   different between Netlify and Script Properties.)
5. Sign up with a test email on `/signup` → a `pending` row appears in **Users** and in **Pending Users**.
   Set its `status` to `active`, then log in as that user.

---

## 6. Day-to-day

| Task | Where |
|---|---|
| Approve a paid sign-up | Users tab: `status` → `active` (start/expiry dates are filled in automatically) |
| Reject / block a user | Users tab: `status` → `rejected` / `blocked`, or use the admin panel |
| Change prices, plans, discount codes | Plans / Discounts tabs (live, no redeploy) |
| Choose public testimonials | Feedback tab: `show` / `company`, or the admin panel |
| Add or change project ideas | ProjectIdeas tab, or the admin panel → Project ideas (live, no redeploy) |
| Turn sign-up off | Settings: `signup_open` = FALSE |
| Change the payment QR | replace `public/payment-qr.png` and push, or set `payment_qr_url` to an https:// image |
| Change website code | push to `main`: Netlify rebuilds automatically |
| Change Code.gs | paste it in, then **Manage deployments → Edit → New version** (same URL) |
| Rotate `LESSON_KEY` | update Script Properties **and** Netlify, then clear the cache and redeploy |

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `401 Unauthorized` on the `/exec` POST | Web app access isn't **Anyone**, the script was never authorized, or the URL is from an old deployment (step 2) |
| Netlify 404 on refresh | `netlify.toml` redirect is missing or wasn't picked up |
| Build error "LESSON_KEY is missing" | add `LESSON_KEY` in Netlify environment variables (scope: Builds) |
| Login works but lessons don't open | the `LESSON_KEY` in Netlify and in Script Properties are different |
| Requests still go to the old backend | you changed `VITE_APPS_SCRIPT_URL` without rebuilding: use **Clear cache and deploy** |
| "The Users sheet is missing. Run "Set up sheets" first." | run **CodeConfidence → 1. Set up sheets** in the Sheet |
| Slow first request | Apps Script cold start (1–3 s). This is normal |

### Limits of Google Sheets as a database

Apps Script has daily quotas and a limit of about 30 requests running at the same time. Each request takes
about 0.5 to 2 seconds, and writes wait for each other because they go through a lock. This is fine for hundreds of members.
If you grow well beyond that, plan a move to a real database.

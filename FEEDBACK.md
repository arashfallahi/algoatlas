# Set up feedback email on Cloudflare Pages

**Upgrading from 1.0.0?** Keep the same five settings. Check that the sender and recipient are bare email addresses, then [verify the deployment](#4-deploy-and-verify). If an older deployment lacks `FEEDBACK_FROM_EMAIL` or `FEEDBACK_TO_EMAIL`, add them in [step 3](#3-set-the-pages-variables-and-secrets) and redeploy. Missing settings disable feedback while the study app remains available.

The [Pages Function](functions/api/feedback.js) runs whenever the dialog submits a `POST /api/feedback` request. It [validates the Turnstile token](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and immediately calls [Resend’s email API](https://resend.com/docs/api-reference/emails/send-email). This request is the trigger. You can run the feature without a separate Worker, queue, database or webhook.

## 1. Prepare Resend

1. In [Resend Domains](https://resend.com/domains), check that the sender’s domain is verified. For a new domain, add the [DNS records Resend provides](https://resend.com/docs/dashboard/domains/introduction) and wait for verification.
2. Choose one sender on that domain and one destination inbox. The destination can use a different domain.
3. In [Resend API Keys](https://resend.com/api-keys), create a sending key for AlgoAtlas restricted to the verified domain, or use an existing key with the appropriate [permissions](https://resend.com/docs/dashboard/api-keys/introduction). Save the key securely for step 3.

## 2. Configure Pages and Turnstile

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), open **Workers & Pages**. Select the Pages project or connect this Git repository to a new Pages project.
2. Use the repository root, build command `npm run build` and output directory `dist/angular-algorithm/browser`. Pages compiles the root [`functions/` directory](https://developers.cloudflare.com/pages/functions/get-started/) alongside the Angular build. [`public/_routes.json`](public/_routes.json) limits Function invocations to `/api/feedback`. Use Git integration or Wrangler because [dashboard drag and drop](https://developers.cloudflare.com/pages/get-started/direct-upload/) skips the Functions directory.
3. In **Turnstile**, open the existing widget or create one. Choose [**Managed** mode](https://developers.cloudflare.com/turnstile/concepts/widget/) so Cloudflare can offer a checkbox when a background check needs interaction. Existing **Invisible** widgets still work but cannot offer a checkbox. Allow `algoatlas.arashfallahi.com` and any other hostnames where feedback should work. Enter hostnames without a scheme or path. Copy the matching [site key and secret key](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/).

The dialog runs the check in the background and shows “Running security check…” in the send button. With Managed mode, the [interaction-only setting](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/#appearance-modes) shows a compact checkbox only when needed. Keep the link to [Cloudflare’s Turnstile Privacy Addendum](https://www.cloudflare.com/en-gb/turnstile-privacy-policy/) in the [AlgoAtlas privacy policy](src/app/privacy/privacy.html). Visitors can open `/privacy` from the footer or feedback dialog.

## 3. Set the Pages variables and secrets

Open **Workers & Pages → your Pages project → Settings → Variables and Secrets**. Select **Production**. Choose **Add** for each row, enter its name and value, select **Encrypt** for secrets, then save. Cloudflare exposes [both types of settings](https://developers.cloudflare.com/pages/functions/bindings/#environment-variables) to the Function through `env`.

| Name | Cloudflare setting | Value |
| --- | --- | --- |
| `FEEDBACK_FROM_EMAIL` | Text | One sender on your verified Resend domain, e.g. `contact@example.org` |
| `FEEDBACK_TO_EMAIL` | Text or encrypted secret | One destination inbox, e.g. `feedback@example.org` |
| `PUBLIC_TURNSTILE_SITE_KEY` | Text | Public key from the Turnstile widget |
| `TURNSTILE_SECRET_KEY` | Encrypted secret | Secret key from the same widget |
| `RESEND_API_KEY` | Encrypted secret | Resend key from step 1 |

Replace the example addresses. Enter each as a single bare address without a display name, angle brackets, quotes or a list. Choose encryption for the recipient if you want to hide its value in the dashboard. Only the public site key is returned to the browser. The Function ignores any sender or recipient supplied by visitors.

Configure **Preview** separately if needed. For a preview that exercises Resend without emailing the production inbox, use [`delivered@resend.dev`](https://resend.com/docs/dashboard/emails/send-test-emails) as the recipient. Use a Turnstile widget that permits the preview hostname.

## 4. Deploy and verify

1. Deploy again after adding or changing any setting. In a Git-connected project, retry the deployment or push a new commit. No Angular source edits are needed to change either address.
2. Open `/api/feedback` on the deployed site. HTTP 200 and JSON containing only `siteKey` confirm that all five values are present and the two addresses pass the format check. This request contacts neither provider. It cannot verify the widget key pair, hostname, Resend permissions or sender domain.
3. Open a lesson and select **Feedback**. Submit a distinctive comment and a rating once. A production submission sends a real message. **Feedback sent** means Resend accepted the request.
4. In [Resend Emails](https://resend.com/emails), look for one message titled **AlgoAtlas feedback**. Check the sender, recipient and delivery status. In the destination inbox, confirm the lesson path, rating and comment. A Resend test recipient simulates delivery and has no inbox to check.

The email excludes search queries, URL fragments, playground code and study progress. Closing the dialog while it says **Sending…** leaves the request in progress. If it succeeds while closed, the next visit opens an empty form.

On failure the dialog keeps the draft in memory and requests a fresh Turnstile token when online. Reloading the page clears the draft. Retrying the same draft on the same page without reloading reuses a [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys) to prevent duplicate emails within 24 hours.

## Submission limits

The Pages Function counts validly formatted submissions before calling Turnstile or Resend. It allows five attempts per IP address per minute at each Cloudflare location. Additional attempts receive HTTP 429 with a `Retry-After` delay in seconds. Opening the form does not count.

An upstream limit can also return HTTP 429 before the request reaches the Function. The dialog accepts a delay in seconds or a GMT date in `Retry-After`. It waits one minute if the header is missing or invalid. After the delay, verification resumes when the dialog is open and the browser is online. The draft stays available and only the visitor can submit again.

The [Cloudflare Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/) stores only a count under a keyed identifier that changes each minute. It expires at the minute boundary. The limit is approximate because concurrent increments can overlap and caches are local to each data center. If the cache or Cloudflare visitor IP is unavailable, the Function still requires a valid Turnstile token. No extra Pages binding is required.

## Local checks

The [testing lab](TESTING.md) covers three boundaries without credentials or email delivery.

- Run `npm test -- --watch=false --include=src/app/feedback` to exercise the Angular dialog and Turnstile lifecycle, including retries, delayed callbacks and cleanup.
- Run `npm run test:feedback` to send requests to the Pages Function in Node with simulated providers and an in-memory cache.
- Run `npm run test:e2e` to exercise the built dialog with Playwright. The browser test intercepts the endpoint and widget script. Follow step 4 separately to confirm real delivery.

For a browser test with [Wrangler](https://developers.cloudflare.com/pages/functions/local-development/), create an ignored `.dev.vars` file in the repository root. Replace the sample values with development credentials and a sender on your verified domain. Keep the test recipient to simulate delivery through Resend.

```dotenv
FEEDBACK_FROM_EMAIL=contact@example.org
FEEDBACK_TO_EMAIL=delivered@resend.dev
PUBLIC_TURNSTILE_SITE_KEY=your_development_site_key
TURNSTILE_SECRET_KEY=your_development_widget_secret
RESEND_API_KEY=your_development_resend_key
```

Use a separate Turnstile widget that allows `localhost`. [Cloudflare’s dummy tokens](https://developers.cloudflare.com/turnstile/troubleshooting/testing/#dummy-token-behavior) return a fixed hostname and omit the action, so they fail the Function’s hostname and `feedback` action checks. Keep `.dev.vars` out of version control.

```sh
npm run pages:dev
```

Open the printed local port using `localhost` and repeat the checks in step 4. The Angular dev server started by `npm start` serves only the UI.

## Troubleshooting

Open the browser’s Network panel and start [streaming the Pages Function logs](https://developers.cloudflare.com/pages/functions/debugging-and-logging/) for the active deployment before reproducing a failure. Look for `GET` when the dialog opens and `POST` after pressing **Send feedback**. The Function logs the failing provider and HTTP status for upstream rejections. Avoid sharing request bodies, tokens or secrets.

| Symptom | What to check |
| --- | --- |
| `GET /api/feedback` returns HTML or 404 | Confirm Pages deployed the root `functions/` directory and the output includes `_routes.json`. |
| HTTP 503 | Check all five values in the active environment. Remove surrounding quotes, display names and port numbers from email addresses. Look for missing or repeated dots in the domain. Redeploy after saving. |
| The security check is taking longer than usual | After 20 seconds the dialog offers **Try again**. A slow check can still finish until you restart it. Restarting keeps the draft. |
| The security check fails | Check the browser console for a [Turnstile error code](https://developers.cloudflare.com/turnstile/troubleshooting/client-side-errors/error-codes/). `110200` means the hostname is unauthorized. For `200500`, check whether scripts and frames from `challenges.cloudflare.com` can load. |
| Repeated `300xxx` or `600xxx` errors, including `600010` | Turnstile retries the challenge once. If it keeps failing, try a different browser or network. For recurring failures with Invisible mode, consider switching the dashboard widget to Managed. Automated browsers can trigger these errors with real keys. |
| POST returns 403 | Check the same-origin request, Turnstile secret, hostname and `feedback` action. The token must be fresh. Resend has not been called. |
| POST returns 429 | Wait for the cooldown and retry once. Visitors sharing a public IP address also share a limit at the same Cloudflare location. |
| POST returns 502 | Check the Function log for `turnstile` or `resend`. If Resend returned 403, check [the API key, domain and recipient restrictions](https://resend.com/docs/api-reference/errors). A timeout can leave delivery uncertain. Retry the same draft to reuse its idempotency key. |
| Success but no email | Check the active environment’s recipient, the Resend delivery event and spam folder. Replace any test recipient before going live. |

The Function uses [manual redirects](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#reject-redirects-in-fetch) and rejects non-2xx responses from both providers. Older Workers runtimes throw before sending a request with `redirect: 'error'`. Direct requests to Resend must also include a [User-Agent header](https://resend.com/docs/api-reference/introduction#user-agent).

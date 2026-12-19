# AlgoAtlas changelog

## [1.2.2](https://github.com/arashfallahi/algoatlas/tree/v1.2.2) - 2026-12-19

- Clarified the project's AI-assisted educational purpose and the limits of its pre-1.0.0 version history.
- Updated the project version and current release references.

## [1.2.1](https://github.com/arashfallahi/algoatlas/tree/v1.2.1) - 2026-12-17

### Curriculum correction

- Corrected the broken-stair example in Climbing Stairs. When stair 2 is unavailable, stair 3 is reached by `[1, 2]`; `[1, 1, 1]` touches the broken stair and is invalid.
- Reviewed the Word Search and Dynamic Programming challenges against their worked boards and recurrence assumptions.
- Cross-checked the curriculum against authoritative references, including NIST for binary search, Huffman coding and Dijkstra's algorithm, and MDN for JavaScript safe integers.
- Added a regression test for the broken-stair recurrence boundary.

Lesson links, saved study data, playground examples and feedback settings remain compatible with 1.2.0.

## [1.2.0](https://github.com/arashfallahi/algoatlas/tree/v1.2.0) - 2026-12-17

- The new [About page](https://algoatlas.arashfallahi.com/about) introduces AlgoAtlas with a five-card puzzle that leads to the Binary Search lesson. The footer links to the page and readers can email Arash Fallahi directly.
- The [Angular study guide](README.md#study-angular-through-real-features) pairs examples of signals, lazy routing, zoneless rendering and component testing with the specs that exercise them.
- New route and browser tests cover the contact links, keyboard access to the puzzle, navigation to the full lesson and accessibility in both themes.

Existing lesson links, saved progress and deployment settings remain compatible with 1.1.1.

## [1.1.1](https://github.com/arashfallahi/algoatlas/tree/v1.1.1) - 2026-12-17

### Fixes

- The keyboard skip link focuses the current page’s main content and preserves the route and search query.
- The temporary storage warning clears when a later change successfully saves the session, including previously unsaved progress.
- Copy status stays with the lesson or playground editor that requested it when the clipboard responds after navigation or an edit.
- A late feedback response can no longer start a cooldown or verification retry after Angular destroys the form.
- Demo frames retain their original swap indices when a trace generator reuses the pair for another step.

### Testing and learning

- The [Angular testing lab](TESTING.md) maps the suite to application risks and includes eight exercises, focused commands and debugging instructions.
- New and expanded tests cover route reuse, bookmarks, progress, storage failures, clipboard permissions, demo playback, editor drafts, worker cancellation and the feedback request lifecycle.
- Verification now checks browser spec types and enforces separate Angular and Pages Function coverage thresholds. CI exercises the built app in Chromium with Playwright, including keyboard, narrow layout, theme and axe accessibility checks. It retains browser failure traces and screenshots for seven days.

Lesson URLs, saved study data, feedback requests and deployment settings remain compatible with 1.1.0.

## [1.1.0](https://github.com/arashfallahi/algoatlas/tree/v1.1.0) - 2026-12-16

### Feedback

- The send button shows when the form is checking security, waiting for a connection or sending feedback. The indicator respects reduced motion.
- Turnstile retries transient errors once. After 20 seconds, you can restart a slow check or wait for it to finish. Managed widgets can show a compact checkbox.
- The form keeps your draft through connection loss, verification failures and rate limits. It waits for the server’s retry time before requesting a fresh token. You choose when to submit again.
- If you close the dialog and the submission succeeds, the next visit opens an empty form.

### Deployment and verification

- The Pages Function limits feedback to five attempts per minute per IP address at each Cloudflare location. See [submission limits](FEEDBACK.md#submission-limits) for how the temporary counter works.
- The feedback endpoint reports malformed sender and recipient settings before a visitor submits the form. Version 1.0.0 deployments with valid settings need no changes.
- Static pages and the feedback endpoint now send security headers. The production build checks the content security policy and rejects environment files anywhere in the published directory.
- The build checks the feedback Function for syntax that Cloudflare Pages rejected during the 1.1.0 preview, including JSON import attributes.
- Local development uses a pinned version of Wrangler. GitHub Actions runs the verification suite on pull requests, merge groups and pushes to `main`.

## [1.0.0](https://github.com/arashfallahi/algoatlas/tree/v1.0.0) - 2026-12-15

The first stable release includes 100 algorithm lessons across 12 topics. Existing lesson links, bookmarks and completion records continue to work.

### Study and practice

- Search and filter the library, bookmark lessons and track progress in your browser.
- Step through an interactive demo for every lesson, with a worked example, complexity analysis, TypeScript implementation and interview tips.
- Edit and run TypeScript locally in the playground and compare operation counts across input sizes.

### Feedback and privacy

- Send a rating, a comment or both through Cloudflare Pages and Resend. If verification stalls, retry without losing the draft.
- Read the [privacy policy](src/app/privacy/privacy.html) from the footer or feedback dialog. It explains local storage, Invisible Turnstile and feedback delivery.

### Deployment

For feedback on an existing deployment, set `FEEDBACK_FROM_EMAIL` and `FEEDBACK_TO_EMAIL` alongside the Turnstile and Resend keys, then redeploy. See the [feedback setup guide](FEEDBACK.md) for all five settings and delivery checks.

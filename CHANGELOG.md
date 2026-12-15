# AlgoAtlas changelog

## Unreleased

- Limit repeated feedback attempts at the Cloudflare edge and keep drafts available during cooldowns.
- Add browser security headers, exclude environment files throughout the published directory and pin the local Wrangler dependency.
- Run the project verification suite on GitHub for pull requests, merge groups and pushes to `main`.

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

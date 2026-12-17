# AlgoAtlas

[![AlgoAtlas v1.1.1](https://img.shields.io/badge/release-v1.1.1-6741d9)](CHANGELOG.md) [![Angular 22](https://img.shields.io/badge/Angular-22-bc1142)](https://angular.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6)](https://www.typescriptlang.org/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-087e99)](https://tailwindcss.com/) [![MIT License](https://img.shields.io/badge/License-MIT-24734b)](LICENSE)

**AlgoAtlas** is an Angular study app for software engineering interviews. Browse 100 lessons across 12 topics, compare time and space costs, and step through an interactive demo for every algorithm. Every lesson has a worked example, an explanation, a TypeScript implementation and three interview tips.

[Arash Fallahi](https://arashfallahi.com) wrote the prompts and handled deployment. AI generated all application code and lesson content. See [License and reuse](#license-and-reuse) for reuse terms.

The [Angular testing lab](TESTING.md) includes a coverage assessment and eight hands-on exercises. Follow a bookmark from a signal to a browser reload, test two-way binding with a host component, reproduce a route change during a clipboard request and debug a keyboard regression. The [curriculum audit](CONTENT-AUDIT.md) records the corrections, verification results and remaining assumptions for all 12 topics.

## Technology stack

| Layer | Tools |
| --- | --- |
| Interface | Angular 22, TypeScript 6, Tailwind CSS 4 and SCSS |
| Playground | CodeMirror, Sucrase and QuickJS in a Web Worker |
| Testing | Angular TestBed, Vitest, jsdom, Testing Library, the Node.js test runner, Playwright and axe-core |
| Hosting | Cloudflare Pages, one Pages Function, Turnstile and Resend |

## Architecture overview

- **Study a lesson.** Angular loads lesson details and visualization code on demand. Step through a trace, compare time and space costs, then try the worked example.
- **Experiment locally.** Edit the TypeScript implementation in the playground, run a sample and compare operation counts across input sizes. The worker runs examples in the browser without a remote execution service.
- **Send feedback.** Only the feedback dialog uses the Pages Function. Study routes and compiled assets are served directly by Pages.

## Run locally

Use the Node.js version in [.node-version](.node-version) and npm. Use the local CLI through npm. After cloning, run `npm ci` once. Start the development server with `npm start` and open [localhost:4200](http://localhost:4200).

| Command | Purpose |
| --- | --- |
| `npm run verify` | Lint, type-check lesson examples and browser specs, run Function tests and Angular tests with coverage thresholds, then build and check production assets |
| `npm run lint` | Check Angular, TypeScript and template accessibility conventions |
| `npm run format` | Format application sources and tools with Prettier |
| `npm run check:examples` | Type-check each displayed implementation, sample expression and benchmark factory together in isolation |
| `npm test` | Run Vitest through Angular CLI in watch mode in a terminal. Add `-- --watch=false` for one run |
| `npm run test:coverage` | Run the Angular suite once and produce HTML, JSON summary and terminal coverage reports |
| `npm run test:feedback` | Test the Pages Function and enforce its own coverage thresholds with simulated Turnstile and Resend responses |
| `npm run check:e2e` | Type-check Playwright configuration and specs without starting a browser |
| `npm run test:e2e` | Build and test the production app in Chromium. Install the browser once with `npx playwright install chromium --only-shell` |
| `npm run build` | Build into `dist/angular-algorithm/browser` and check the notices, security headers, asset exclusions, routing and Function configuration |
| `npm run pages:dev` | Build and serve the static app and Function locally with the project's pinned Wrangler version |

To repeat CI locally, install the browser once, run `npm run verify`, then `npx playwright test` to reuse the build. If the browser download is unavailable, you can [use an installed Chrome](TESTING.md#browser-setup). See [the testing guide](TESTING.md) for focused runs, debugging and how to interpret coverage.

For static hosting, serve the contents of the browser directory and configure an index.html fallback for client routes. Fonts and icons are packaged locally. All study features work without an account or a backend. Feedback requires the Pages Function described below. The dialog reports that feedback is unavailable on the Angular dev server or a static-only host.

## Feedback on Cloudflare Pages

The **Feedback** button opens a dialog on every page. Visitors can send a comment of up to 2,000 characters, a rating from 1 to 5 stars, or both. Opening the dialog requests the public Turnstile site key from `GET /api/feedback` and starts verification in the background. Managed widgets can also show a checkbox when Cloudflare requires interaction. The footer and dialog link to the [privacy policy](src/app/privacy/privacy.html) at `/privacy`, including Cloudflare’s Turnstile Privacy Addendum.

The send button shows when verification is running, the browser is offline or a submission is in progress. If a check takes longer than 20 seconds, you can wait or select **Try again**. Your draft stays in memory during retries, connection loss and [rate limits](FEEDBACK.md#submission-limits). The form never resubmits automatically.

Each submission triggers [a Pages Function](functions/api/feedback.js) that verifies the Turnstile token and sends the page path, rating and comment through Resend. The app keeps no feedback database.

### Deployment

Connect the [public GitHub repository](https://github.com/arashfallahi/algoatlas) to **Cloudflare Pages** and use these build settings. The `private` flag in `package.json` prevents accidental npm publication.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Framework preset | None |
| Build command | `npm run build` |
| Output directory | `dist/angular-algorithm/browser` |

Pages reads [.node-version](.node-version) for the build. Remove any conflicting dashboard Node override. Keep [functions/](functions/) at the repository root. Angular copies [_routes.json](public/_routes.json) into the published directory. It selects only `/api/feedback` for Functions. Pages serves the Angular shell for [client routes](src/app/app.routes.ts) through its [native SPA fallback](https://developers.cloudflare.com/pages/configuration/serving-pages/). No catch-all Function or redirect is needed.

After `npm run build`, Pages bundles the Function with its own version of Wrangler. The build checks the Function for ES2022 syntax because Wrangler 3.114.17 rejects JSON import attributes. Check the Cloudflare Pages preview on the pull request before merging.

After deployment, open `/lessons/bubble-sort` and refresh it directly. Check that `/api/feedback` returns JSON with the public site key when configured, or HTTP 503 without credentials. Lessons and the playground remain available in either case. Configure production and preview credentials separately. Never put secrets in Angular files or the build output.

Follow the [feedback email setup guide](FEEDBACK.md) to configure Cloudflare Pages, Turnstile and Resend, then test delivery. Version 1.1.1 uses the same five settings as 1.0.0. Existing Invisible widgets still work. Choose Managed mode to let visitors complete a checkbox when needed.

### Security controls

- [Static response headers](public/_headers) prevent framing and restrict scripts, workers and connections. The policy allows Turnstile scripts and frames, WebAssembly for QuickJS and inline styles for Angular and the editor. The build disables critical CSS inlining to avoid an inline script loader. Pages Functions set their own response headers.
- Keep secrets in Pages settings or an ignored local `.dev.vars` file. Angular excludes `.env*` and `.dev.vars*` from copied assets. The build checks the entire published directory for those files. The [feedback limit](FEEDBACK.md#submission-limits) uses a temporary counter at the Cloudflare edge.
- Submit changes to `main` through pull requests. The [verification workflow](.github/workflows/verify.yml) runs `npm ci`, `npm run verify` and Playwright against the resulting build with read-only repository access. The required check is **AlgoAtlas verification**. Keep force pushes and branch deletion disabled on `main`.
- Git records the commit email in public history. To keep your address private, configure your [GitHub noreply address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) with `git config --local user.email` before committing.

## Using the library

Press `/` to focus global search and Escape to clear it. Search accepts titles, summaries, topics and abbreviations such as BFS. Sort or filter the results and use **Random lesson** to pick from that set. Click the bookmark on a card to save it. **Mark complete** at the bottom of a lesson updates the progress page. Clicking **Completed** undoes that action.

The library opens with Bubble Sort. Select the algorithm name in the demo to switch examples, or open any lesson to see its walkthrough. Press **Play demo** to start. Pause, step backward or forward, drag the timeline, change playback speed, or reset to the first step. The timeline also supports arrow keys, Home and End. Each walkthrough uses a fixed example. Use **Open playground** on a lesson to edit the code and run your own inputs.

Bookmarks, completion, theme and view mode live in browser local storage under `algo-atlas.study.v1`. Clearing site data removes them. If storage is blocked, the session still works in memory. Once storage is available again, the next change saves the entire session and clears the warning.

## Running and comparing examples

The playground opens with the lesson’s TypeScript in **Code**. **Example** contains the expression that produces the displayed answer. Edit **Benchmark** separately to change the inputs for the six points on the growth chart. Use **Run code** or Ctrl/⌘ + Enter. With **Live** enabled, edits also trigger a run. Edits survive navigation within the tab until reload. **Reset all** restores the three editors for that lesson.

Read the input description under each chart. A lesson gives the worst-case time bound unless it specifies another case. The **Scenario model** shows reference work for the selected inputs. For example, Quickselect partitions equal keys in one linear pass even though its worst case is quadratic. An **Upper bound model** can substantially exceed the work a pruned search performs. On a lesson page, the vertical scale is in model units.

In the playground, **Steps** counts entries into implementation functions and loop bodies. Built-in operations can hide work. **Runtime** reports microseconds per call using the median of three batches, with input preparation outside the timer. The dashed model scales to a positive measured peak so you can compare shapes. The slider reads all six points, including any whose axis labels would overlap. Six samples alone cannot establish a complexity bound.

## Project map

The standalone, zoneless application uses strict template checks, signal inputs and lazy routes. Files follow the [Angular style guide](https://angular.dev/style-guide) with tests and templates next to their feature.

| Path under `src/app` | Responsibility |
| --- | --- |
| `app.*` | Navigation shell, routes, application providers and deep-link tests |
| `catalog/` | Lesson interfaces, topic registry, searchable metadata and lazy lesson content |
| `feedback/` | Feedback dialog, star rating and on-demand Turnstile verification |
| `privacy/` | Privacy policy for local study data and feedback |
| `library/` | Browse, search, topic filters, progress overview, cards and schematic illustrations |
| `lesson/` | Reading view, code copy, next lesson and completion action |
| `playground/` | Code editors, per-lesson drafts, QuickJS worker, benchmark instrumentation, shared growth chart and example tests |
| `study/` | Injectable state service that owns saved IDs, preferences and persistence |
| `shared/` | Controls used by more than one feature |
| `visualizers/` | Topic-specific step generators, shared playback controls, diagrams and tests |

The library, bookmarks, progress and topic routes share a browsing component. A lesson route validates the ID and resolves that topic’s content before rendering. Keep state transitions in the owning class, derive display state with computed signals, and use pure functions for deterministic algorithm logic. Prefer composing small components over adding a base component.

## Extend the curriculum

1. Add metadata to `src/app/catalog/lessons/<topic>.ts`. Pick a unique kebab-case ID. Saved progress and deep links use that ID. Array order controls the next lesson.
2. Add the same key to `<topic>.details.ts`. Include assumptions, a worked example, a complete TypeScript snippet, a runnable sample and a challenge. Give at least three distinct interview tips in `tips`. Use concrete edge cases, trade-offs or follow-up questions. State the meaning of each complexity variable and qualify average or amortized bounds. Supply six increasing sizes, a benchmark factory that prepares fresh inputs and a model consistent with the scenario. Set `upperBoundModel` when plotting a loose search bound.
3. For a new topic, register its icon, metadata and dynamic imports for lesson content and demos in `catalog/catalog.ts`. Topic navigation and counts derive from this registry. Choose its diagram and palette in `library/diagram.*`.
4. Add the ID to `visualizers/traces/<topic>.ts`. Write a pure function that records an initial example, intermediate steps and the final result. Use `frame`, `row`, `bars`, `grid` and `graph` from `visualizers/trace.ts` to snapshot state as the algorithm runs. Add a test for the intermediate decisions and the result. The demo player loads only the selected topic and handles playback for both the library and the lesson.
5. Add an independently worked answer to `playground/execute.spec.ts`. Use `runExample` from `playground/example-testing.ts` in tests for boundary inputs. Check that the diagram, caption, worked example and playground describe consistent decisions and results.
6. Run `npm run verify`. The type check compiles the examples. The tests execute them in QuickJS, compare their printed answers and exercise every benchmark size. Run `npx playwright test` and follow the [browser checks](CONTENT-AUDIT.md#browser-checks) for the new lesson.

See [DESIGN.md](DESIGN.md) for styling, accessibility and responsive conventions.

## Releases

AlgoAtlas follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). The [changelog](CHANGELOG.md) lists changes by release. Compatibility covers lesson and playground links, saved bookmarks and progress, and the documented feedback API and deployment settings.

| Version change | When to use it | Example |
| --- | --- | --- |
| Patch | Backward-compatible fixes | Correct a walkthrough or fix feedback delivery |
| Minor | Backward-compatible features | Add a lesson or a playground control |
| Major | Incompatible changes | Require a new feedback setting that breaks existing deployments |

To prepare a release, start a branch from the latest `main`. Find the previous release with `git describe --tags --abbrev=0 --match "v[0-9]*"`. Review `git log --no-merges <tag>..HEAD` with that tag and choose the largest applicable version change.

1. Run `npm version patch --no-git-tag-version`, substituting `minor` or `major` as appropriate. This updates `package.json` and `package-lock.json` together.
2. Update the release badge, changelog and Resend `User-Agent` in [the feedback Function](functions/api/feedback.js). Run `npm run verify` to check the version header and build. Run `npx playwright test` against those assets.
3. Commit both package files, the feedback Function and the documentation together. Open a pull request and merge it after verification and the Pages preview pass.
4. Create an annotated Git tag on the merged release commit using `v` followed by the version in `package.json`. Push it with `git push origin <tag>`, replacing `<tag>` with the new tag name.

## License and reuse

The [MIT license](LICENSE) applies to the extent the project owner holds rights to grant. Copyright protection for AI output varies by jurisdiction. For example, the [U.S. Copyright Office](https://www.copyright.gov/newsnet/2025/1060.html) requires sufficient human authorship.

MIT allows reuse and modification, including commercial use, with the copyright and permission notices preserved in copies or substantial portions. The software is provided without warranty. The footer credit is optional for downstream projects. Third-party libraries, icons and fonts retain their own licenses. The production build includes the project and third-party notices in `licenses.txt`.

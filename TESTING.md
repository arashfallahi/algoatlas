# Angular testing lab

Start with a behavior you can observe. For example, a reader bookmarks a lesson, reloads the tab and finds the lesson in Bookmarks. Which part could fail? An invalid ID could enter the saved set, the button could be wired to the wrong lesson, or the data could disappear on reload. Each failure needs a different test.

## First run

Use the Node version in [.node-version](.node-version). From the repository root, install the locked dependencies and run one small suite.

```sh
npm ci
npm test -- --watch=false --include=src/app/study/study-state.spec.ts
```

In an interactive terminal, omit `--watch=false` to rerun on save. Angular CLI compiles the templates and initializes TestBed before Vitest loads the specs. Use the CLI for these files so the tests run in the same environment as CI. See [Angular’s testing overview](https://angular.dev/guide/testing).

| What you want to check | Command |
| --- | --- |
| One feature | `npm test -- --watch=false --include=src/app/library` |
| One behavior by name | `npm test -- --watch=false --include=src/app/lesson --filter="pending copy"` |
| All Angular and algorithm specs | `npm test -- --watch=false` |
| V8 coverage and thresholds | `npm run test:coverage` |
| Pages Function requests and coverage in Node | `npm run test:feedback` |
| TypeScript inside the lesson strings | `npm run check:examples` |
| Browser specs and configuration types | `npm run check:e2e` |
| All checks through the production build | `npm run verify` |
| Production browser tests, including a fresh build | `npm run test:e2e` |

### Browser setup

Install Chromium once after `npm ci`. Repeat the install when the Playwright version changes. On a Linux host that needs system libraries, use the CI command with `--with-deps`.

```sh
npx playwright install chromium --only-shell
npm run verify
npx playwright test
```

The last command reuses the verified build. [Playwright](playwright.config.ts) starts and stops Wrangler on `127.0.0.1:4173` and uses the built SPA, its headers and its deep-link fallback. No development server, provider credentials or inbox is needed. Browser specs intercept feedback traffic. Use `npx playwright install chromium` for the full bundled browser if you want to run headed.

If the download is unavailable and Chrome is already installed, you can run the same specs with that browser. In PowerShell, run the following in a fresh terminal. On macOS or Linux, use `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`.

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm run test:e2e
```

## Choose the smallest test that can catch the bug

Take the bookmark example through these layers. Each adds one reason the feature might fail.

| Question | Test boundary | What to keep real |
| --- | --- | --- |
| Which lessons match a query? | [Pure function](src/app/library/browse.spec.ts) | Call the function with a small input and compare IDs in order. No fixture is needed. |
| Can a later toggle mutate a previous bookmark set? | [Service](src/app/study/study-state.spec.ts) | Inject the real service, keep references to the original and saved sets, toggle again and compare all three. |
| Does clicking a card’s bookmark also follow its link? | [Routed component](src/app/library/library.spec.ts) | Render the real card in the router outlet. Click by accessible name and check the URL, pressed state and Bookmarks view. |
| Does the bookmark survive a new document? | [Browser journey](e2e/study.spec.ts) | Reload in the same browser context. Check saved state through the UI, then undo the change. |

Start a regression test with the event that caused the bug. Arrange only its prerequisites, perform the action, then assert the result visible to the caller. Run the test against the broken behavior first. If it passes, check whether you reached the right state or replaced the behavior under test with a mock.

### Synchronizing a zoneless Angular test

| What changed | How to observe it |
| --- | --- |
| A signal was written | Read the signal or its computed value directly. Use `TestBed.tick()` for scheduled Angular work such as a persistence effect. |
| A component input or a bound event changed the view | Use `componentRef.setInput` or dispatch the event, then `await fixture.whenStable()`. A manual `fixture.detectChanges()` is useful when deliberately inspecting one intermediate render. |
| A browser or provider callback is pending | Resolve or reject the promise you control, then wait for the fixture. Angular stability alone cannot finish an external request. |
| The outcome depends on elapsed time | Fake only the relevant timer APIs. Check just before and at the deadline, then restore the clock in teardown. `TestBed.tick()` does not advance that clock. |
| A real page is navigating or rendering | Await the action and use a retrying locator assertion such as `await expect(heading).toBeVisible()`. |

See [Angular’s zoneless testing guidance](https://angular.dev/guide/zoneless#testing-and-debugging). The [Vitest configuration](vitest-base.config.ts) requires at least one assertion per test. When a callback is the only place an assertion could run, also await its completion or check that it was invoked.

### Follow a small feature from a route to a browser test

The [About page](src/app/about/about.html) uses a native disclosure to reveal a puzzle answer. The [router spec](src/app/app.routes.spec.ts) starts directly at `/about` and checks the title, heading, email destination and library link. Run it with `npm test -- --watch=false --include=src/app/app.routes.spec.ts --filter="opens About"`.

The [browser test](e2e/accessibility.spec.ts) starts in the library, follows the footer link and presses Enter to reveal the answer. It checks accessibility before and after the reveal, then follows the link to Binary Search. After a build, run `npx playwright test e2e/accessibility.spec.ts -g "About puzzle"`. The two starting points matter. A passing deep-link test could still leave a reader with no way to discover the page.

## What the assessment found

The 1.1.0 suite had 534 Angular CLI tests in 18 files and 12 Node tests. Repeating checks across 100 lessons gave it broad algorithm coverage. Yet the Angular run executed no lines in the shell, CodeMirror adapter, drafts service, playground component, runner or worker entry point. The per-file report and a review of user journeys guided the additions below.

| Area | Starting point and gap | Where to study the current checks |
| --- | --- | --- |
| Curriculum and algorithms | Example results and frame invariants had broad coverage. A consistent set of missing or orphaned keys could still slip through. Mutable trace inputs could rewrite earlier steps. | [Catalog key equality](src/app/catalog/catalog.spec.ts), [trace snapshots](src/app/visualizers/trace.spec.ts), [bounded exhaustive inputs](src/app/visualizers/bubble-sort/trace.spec.ts) |
| State and persistence | A successful storage round trip left malformed data, storage failures and preference effects exposed. | [StudyState](src/app/study/study-state.spec.ts) and [the shell](src/app/app.spec.ts) |
| Routing and browsing | A deep link and pure search results left redirects, reused views, query changes, pagination and button wiring largely untested. | [Router harness](src/app/app.routes.spec.ts), [search and ordering](src/app/library/browse.spec.ts), [library interactions](src/app/library/library.spec.ts), [lesson actions](src/app/lesson/lesson-page.spec.ts) |
| Visualization | Valid frame data alone could miss inaccessible labels, stale playback timers or a failed lazy import. | [Scene and graph rendering](src/app/visualizers/trace-scene.spec.ts), [demo controls and retry](src/app/visualizers/algorithm-demo.spec.ts), [growth chart](src/app/playground/growth-chart.spec.ts) |
| Playground | QuickJS already ran examples and benchmarks. Gaps included scheduled work, partial errors, late messages, tab changes and drafts. | [Execution](src/app/playground/execute.spec.ts), [worker controller](src/app/playground/runner.spec.ts), [worker messages](src/app/playground/runner.worker.spec.ts), [editor bindings](src/app/playground/code-editor.spec.ts), [routed playground](src/app/playground/playground.spec.ts) |
| Feedback | The dialog and Function already had tests. Delayed callbacks, disposal, exact limits and provider failures needed closer checks. | [Widget](src/app/feedback/feedback-verification.spec.ts), [form](src/app/feedback/feedback.spec.ts), [HTTP requests](tools/feedback.test.mjs) |
| Browser behavior | A [manual audit](CONTENT-AUDIT.md#browser-checks) recorded a point in time. Native keyboard behavior, reloads, real editor and worker integration and accessibility needed repeatable checks. | [Playwright journeys and axe scans](e2e/) |

### Release measurements

These are local results from 17 December 2026. Both revisions ran with Node 24.24.0, Vitest 5.1.2 and the same V8 coverage selection under `src/app`. The table records the release comparison. The thresholds below govern future runs.

| Angular CLI suite | 1.1.0 | 1.1.1 |
| --- | ---: | ---: |
| Spec files | 18 | 27 |
| Passing tests | 534 | 634 |
| Statements | 92.70% | 99.03% |
| Branches | 89.34% | 96.14% |
| Functions | 91.26% | 99.56% |
| Lines | 93.64% | 99.63% |

The separate Node suite grew from 12 to 20 tests. Function branch coverage rose from 98.04% to 100%. Lines and functions were already at 100%, yet checking a multibyte character split across request chunks, for example, still added useful evidence about the byte limit.

The 10 Playwright tests ran in installed Chrome. They cover representative journeys in one browser engine. The axe checks cover the library in both themes, a narrow lesson with its explanation expanded and a feedback dialog showing an error. Real provider delivery, screen reader interpretation, cross-browser differences and the full visual review of all 100 lessons remain separate checks. Runtime measurements are checked for valid values, with deterministic step counts used where an exact answer matters.

## Eight hands-on exercises

Use a local practice branch. For each exercise, predict which assertion will fail, make one small change, run the focused spec and read the first failure. Restore the changed line, confirm the spec passes, then refactor if it makes the intent clearer. Keep the tests independent enough to run in any order.

### 1. Find a counterexample without Angular

Open [the Bubble Sort spec](src/app/visualizers/bubble-sort/trace.spec.ts). The final array is checked against an independent numeric sort. Other assertions check the settled suffix and a bound on comparisons. The recursive test enumerates every array of length zero through five over three keys. That is 364 inputs, including repeated values. A failure includes the input.

**Try it.** In [the trace builder](src/app/visualizers/trace.ts), temporarily pass the `swap` tuple straight through from `bars`. Run `npm test -- --watch=false --include=src/app/visualizers/trace.spec.ts`. Why can the final sorted array still be correct? Look for a test that changes the caller’s array after the snapshot. The failing assertion should identify the earlier frame whose indices changed. Restore the copy.

For a new lesson, add an answer worked out independently of the implementation, an edge input and a check of one decision before the final step. [The example checker](tools/check-examples.mjs) compiles each snippet with its sample and factory. [The execution suite](src/app/playground/execute.spec.ts) runs them in QuickJS. Type safety and correctness answer different questions.

### 2. Observe signals and effects

In [StudyState](src/app/study/study-state.ts), `completed` changes immediately and `percent` is computed on demand. A scheduled effect writes to storage and applies the theme. Seed storage **before** `TestBed.inject(StudyState)` because construction reads it. Call `TestBed.tick()` when asserting the effect’s external result.

**Try it.** Add this test inside the existing [StudyState suite](src/app/study/study-state.spec.ts), which owns the storage key and cleanup. First change the last expectation to an empty list and inspect the failure.

```ts
it('keeps a bookmark when completion is undone', () => {
  const state = TestBed.inject(StudyState);
  state.toggle('bookmarks', 'merge-sort');
  state.toggle('completed', 'merge-sort');
  state.toggle('completed', 'merge-sort');

  expect(state.percent()).toBe(0);
  TestBed.tick();
  expect(JSON.parse(localStorage.getItem(key)!).bookmarks).toEqual(['merge-sort']);
});
```

Compare this with the quota failure in [app.spec.ts](src/app/app.spec.ts). The service test shows which values survive a failed write. The shell test tells you whether a reader gets a useful warning. In the recovery case, `mockImplementationOnce` makes just the first write fail. The next change must save both updates and clear the warning.

### 3. Drive a component through its public interface

Read [the scene spec](src/app/visualizers/trace-scene.spec.ts). Set required signal inputs through `fixture.componentRef.setInput`. Wait for `fixture.whenStable()` before querying the rendered result. The same fixture shows a later frame, which exercises recomputation. In [the library spec](src/app/library/library.spec.ts), `within` scopes queries to the fixture and `userEvent.setup()` creates a user for that test.

**Try it.** In the bookmarks scenario, assert that the bookmark button’s pressed state changes on the results page before navigating. Use the existing accessible name and `pressed: true`. Then temporarily remove the button’s `aria-pressed` binding in [Bookmark](src/app/shared/bookmark.ts). The button can still look selected, yet the role query should fail. Restore the binding.

Use `getByRole` for an element that should exist now, `queryByRole` for absence and `findByRole` for an element that appears asynchronously. Reserve structural selectors for assertions about the structure itself, such as the two separate arrow paths in a graph. See [Angular component testing](https://angular.dev/guide/testing/components-scenarios) and [Testing Library user interactions](https://testing-library.com/docs/user-event/intro/).

### 4. Reproduce a race across a route change

Follow [the pending copy test](src/app/lesson/lesson-page.spec.ts). `provideRouter(routes, withComponentInputBinding())` connects real route parameters and resolved data to component inputs. `RouterTestingHarness` navigates from one lesson to another. Angular can keep the same component instance, so an earlier clipboard promise can complete while the next lesson is on screen.

**Try it.** In [LessonPage](src/app/lesson/lesson-page.ts), temporarily remove the ID check before setting the label. Run the focused pending copy command above. The two cases resolve and reject the clipboard request after navigation. Identify the stale label each case displays. Restore the check and verify that both cases leave the next page ready to copy.

The test controls the promise and explicitly releases it after navigation. A fixed delay would leave the order to the machine. Compare with [the playground](src/app/playground/playground.spec.ts), where the active editor can change without navigation. See [Angular routing tests](https://angular.dev/guide/routing/testing).

### 5. Separate a worker from its controller

In [runner.spec.ts](src/app/playground/runner.spec.ts), the worker double accepts a program and can deliver queued messages after termination. The fake clock advances to one millisecond before a deadline and then across it. Each test restores the real timers and worker. In [playground.spec.ts](src/app/playground/playground.spec.ts), `overrideComponent` replaces a component-scoped provider and a child editor while retaining Angular’s input and model bindings.

**Try it.** Start two runs in the runner suite. Deliver a successful result from the second worker, then an error from the first. Assert that the completed chart and status survive. Temporarily remove the worker identity check in [Runner](src/app/playground/runner.ts) to demonstrate that the test can detect the regression.

Fake only the clock APIs the test owns. Angular rendering, promises and external callbacks can each advance separately. [The demo spec](src/app/visualizers/algorithm-demo.spec.ts) controls intervals and checks cleanup on destruction. The browser suite uses the real editor, worker and QuickJS. See [Vitest timer controls](https://vitest.dev/guide/mocking/timers).

Compare the worker double with [the worker entry point test](src/app/playground/runner.worker.spec.ts). It registers the real listener on a temporary worker scope and runs QuickJS. Only the startup failure substitutes the module factory’s return value. The order of output and measurements is part of the contract.

### 6. Trace a submission across three boundaries

Start with [the browser feedback spec](e2e/feedback.spec.ts). Follow the submitted fields to [the Angular form](src/app/feedback/feedback.spec.ts) and [the Function](tools/feedback.test.mjs). The browser intercepts the HTTP request and the provider script. The Function suite constructs real requests and controls the upstream responses locally. The two suites can fail independently.

**Try it.** Give the browser test a URL with a different query and fragment. Keep the expected payload limited to the path. Then find the Function test that exercises the rate limit and identify which provider calls should be absent on the next attempt. Real sender permissions, widget hostnames and inbox delivery require the [deployment checks](FEEDBACK.md#4-deploy-and-verify).

### 7. Test a two-way binding with a host component

Open [the CodeEditor spec](src/app/playground/code-editor.spec.ts). The host binds a writable signal to `[(text)]` and listens for `(run)`. CodeMirror creates its view in `afterNextRender`. A document transaction updates the host signal. An external reset travels in the opposite direction and clears the previous document’s undo history.

**Try it.** Temporarily replace `[(text)]` with `[text]` in the test host. Run `npm test -- --watch=false --include=src/app/playground/code-editor.spec.ts`. Which expectation fails first? Restore the binding, then insert a second edit and assert that the host sees it. Compare the transaction test with the [browser shortcut test](e2e/study.spec.ts), where the browser handles selection, focus and key events.

### 8. Catch a keyboard regression that a scan can miss

The [shell spec](src/app/app.spec.ts) checks the skip link after an Angular navigation. The [browser spec](e2e/accessibility.spec.ts) activates it with Tab and Enter on a narrow lesson. Both the URL and the focused element matter. A different page can also have a focused `main`.

**Try it.** In [the shell template](src/app/app.html), temporarily replace the skip link’s router bindings and click handler with `href="#content"`. Run `npm run build` and `npx playwright test e2e/accessibility.spec.ts -g "narrow lesson"`. Compare the expected lesson URL with the actual one in the trace. The document’s [base URL](src/index.html) affects how the browser resolves a fragment. Restore the link, rebuild and rerun. A successful axe scan alone would not have checked the destination.

## Diagnosing failures and reading coverage

- **A focused spec fails.** Start with the smallest reproducible input. For breakpoints use `npm test -- --debug --include=src/app/study/study-state.spec.ts` and select **Attach to ng test --debug** in VS Code. See [Angular’s debugging guide](https://angular.dev/guide/testing/debugging).
- **Only the full suite fails.** Look for shared storage, timers, unclosed fixtures, unreleased requests or globals. Restore spies and stubs in teardown, even if an assertion fails. Keep expected failures local to the test that triggers them.
- **A browser check fails.** After a build, use `npx playwright test e2e/feedback.spec.ts` to rerun a single file. Inspect the screenshot and `trace.zip` under `test-results/`. The [CI workflow](.github/workflows/verify.yml) keeps these files in the `playwright-failures` artifact for seven days. Run `npx playwright show-trace` with the trace file path. Check the URL, accessibility tree and network events before adding any wait. Prefer Playwright’s [retrying assertions and isolated contexts](https://playwright.dev/docs/best-practices).
- **An accessibility scan fails.** Inspect the reported rule, target and failure summary. Check the affected page by keyboard and in both themes. Automated scans cover only the rendered states. Use [the design checklist](DESIGN.md#responsive-and-interaction-checks) for focus order, clipping, motion and diagram meaning. See [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing).

Run `npm run test:coverage` and open `coverage/angular-algorithm/index.html`. The adjacent `coverage-summary.json` includes the totals and individual files. [Angular CLI](angular.json) selects TypeScript under `src/app`, excluding specs and the test-only example helper. The global minimums are 95% of statements, functions and lines and 92% of branches. Use the full suite for this check. A focused run cannot meet a project-wide coverage target.

Start with an uncovered branch in a feature you know. Describe the missing input or event and the expected outcome before adding a test. A covered line can run with a wrong result. Temporarily changing the behavior should cause a meaningful failure. The many data-heavy lesson files can make aggregate numbers look healthy even when one component has little coverage.

The [Node test runner](https://nodejs.org/api/cli.html#--test-coverage-include) reports the Pages Function separately. `npm run test:feedback` uses Node’s experimental coverage flag and enforces 95% of lines and functions and 92% of branches in `functions/api/feedback.js`. For a single scenario without those thresholds, try `node --test --test-name-pattern="rate limit" tools/feedback.test.mjs`.

Playwright runs separately. Coverage of the TypeScript that stores a code sample also says little about what happened inside the QuickJS guest. Check the independent answers, benchmark sizes and intermediate traces alongside [the coverage report](https://angular.dev/guide/testing/code-coverage).

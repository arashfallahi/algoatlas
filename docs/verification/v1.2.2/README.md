# AlgoAtlas 1.2.2 — verification report

This is a historical record of the successful GitHub Actions verification run for AlgoAtlas 1.2.2, carried out on December 19, 2026. The evidence was archived on December 30, 2026 from the existing run; the tests were not rerun to produce this report.

## Provenance

| Field | Value |
| --- | --- |
| Version | 1.2.2 |
| Tested revision | [`fbea87ccde0bb208374d55c772ad09c33d3d4ef7`](https://github.com/arashfallahi/algoatlas/commit/fbea87ccde0bb208374d55c772ad09c33d3d4ef7) |
| Branch and event | `main`, push |
| Workflow and job | Verification / AlgoAtlas verification |
| Run number / attempt | 16 / 1 |
| Run ID / job ID | 50508682645 / 155847863124 |
| Run started (UTC) | 2026-12-19 16:04:39 |
| Completed run record last updated (UTC) | 2026-12-19 16:06:20 |
| Result | Success |

The [original GitHub Actions job](https://github.com/arashfallahi/algoatlas/actions/runs/50508682645/job/155847863124) is the source of this snapshot and may expire under GitHub's retention policy.

## Files

- [Archived GitHub Actions log](github-actions.log) — decoded job output with timestamps, test summaries and build output. The archive removes the UTF-8 BOM, terminal ANSI styling and temporary runner UUIDs; GitHub's original secret masking is preserved. No test counts, coverage figures or results were changed.
- [Machine-readable summary](coverage-summary.json) — a structured extraction of the observed run/job metadata and test results, including counts per Angular spec file. This is a derived summary, not an original coverage-tool JSON artifact.

## Test results

| Suite | Passed |
| --- | ---: |
| Angular CLI / Vitest (27 spec files) | 636 |
| Node.js feedback Function | 20 |
| Playwright (Chromium) | 11 |
| **Total** | **667** |

These are the three suites counted in this run. The type checks and build below are additional verification steps, not additional tests in the total.

## Angular code coverage (V8)

| Metric | Covered | Total | Coverage |
| --- | ---: | ---: | ---: |
| Statements | 3,073 | 3,103 | 99.03% |
| Branches | 1,233 | 1,282 | 96.17% |
| Functions | 691 | 694 | 99.56% |
| Lines | 2,704 | 2,714 | 99.63% |

The Node.js suite separately reported 100% line, branch and function coverage for `functions/api/feedback.js`. Its coverage is not combined with the Angular figures above.

## Additional checks

| Check | Outcome |
| --- | --- |
| Locked dependency installation (`npm ci`) | Success |
| Angular lint | Success |
| Type checking of 100 lesson examples, samples and benchmarks | Success |
| TypeScript checks for browser tests | Success |
| Production build and license packaging | Success |
| Cloudflare Pages assets, SPA fallback prerequisites and feedback route checks | Success |
| Playwright Chromium installation and browser test execution | Success |

The logs also record dependency deprecation and install-script warnings during installation; verification still completed successfully.

## Reproducing the checks

The original environment was GitHub-hosted Ubuntu 26.04.1 LTS (`ubuntu-latest` at the time of this run), Node.js 24.24.0, npm 11.21.3, Vitest 5.1.2, and Playwright Chromium Headless Shell 160.0.8195.19. In a fresh clone, check out the exact tested revision and use the Node version from [`.node-version`](https://github.com/arashfallahi/algoatlas/blob/fbea87ccde0bb208374d55c772ad09c33d3d4ef7/.node-version).

```sh
git checkout fbea87ccde0bb208374d55c772ad09c33d3d4ef7
npm ci
npm run verify
npx playwright install --with-deps chromium --only-shell
npx playwright test
```

These commands correspond to the [workflow](https://github.com/arashfallahi/algoatlas/blob/fbea87ccde0bb208374d55c772ad09c33d3d4ef7/.github/workflows/verify.yml), [package scripts](https://github.com/arashfallahi/algoatlas/blob/fbea87ccde0bb208374d55c772ad09c33d3d4ef7/package.json) and [testing guide](https://github.com/arashfallahi/algoatlas/blob/fbea87ccde0bb208374d55c772ad09c33d3d4ef7/TESTING.md) at the tested revision. The dependency-install command for Chromium with system dependencies is intended for Linux; consult the testing guide for other environments. Results and timings may vary with the environment.

## Scope and limitations

This record documents successful execution of the defined checks against the tested revision. Code coverage measures what code was exercised, not the fraction of educational content that is correct. It does not certify the correctness of all lessons, all possible inputs, live provider delivery, accessibility in every assistive technology, or every browser. The original tests, expected outcomes and explanatory material still need human review.

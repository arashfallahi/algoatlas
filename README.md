# angular-algorithm

**AlgoAtlas** is an Angular study app for software engineering interviews. Browse 100 lessons across 12 topics, compare time and space costs, and step through an interactive demo for every algorithm. Every lesson has a worked example, an explanation, a TypeScript implementation and an interview tip.

The [curriculum audit](CONTENT-AUDIT.md) records the corrections, verification results and remaining assumptions for all 12 topics.

## Run locally

Developed with Node.js 26.15, npm 12.2, Angular 22 and Tailwind CSS 4. Use the local CLI through npm. After cloning, run `npm ci` once. Start the development server with `npm start` and open [localhost:4200](http://localhost:4200).

| Command | Purpose |
| --- | --- |
| `npm run verify` | Lint, type-check lesson examples, run tests once and create the production build |
| `npm run lint` | Check Angular, TypeScript and template accessibility conventions |
| `npm run format` | Format application sources and tools with Prettier |
| `npm run check:examples` | Type-check each displayed implementation, sample expression and benchmark factory together in isolation |
| `npm test` | Run Angular unit tests with Vitest in watch mode |
| `npm run build` | Build into `dist/angular-algorithm/browser` |

For static hosting, serve the contents of the browser directory and configure an index.html fallback for client routes. Fonts and icons are packaged locally. The app uses no account or external API.

## Using the library

Press `/` to focus global search and Escape to clear it. Search accepts titles, summaries, topics and abbreviations such as BFS. Sort or filter the results and use **Random lesson** to pick from that set. Click the bookmark on a card to save it. **Mark complete** at the bottom of a lesson updates the progress page. Clicking **Completed** undoes that action.

The library opens with Bubble Sort. Select the algorithm name in the demo to switch examples, or open any lesson to see its walkthrough. Press **Play demo** to start. Pause, step backward or forward, drag the timeline, change playback speed, or reset to the first step. The timeline also supports arrow keys, Home and End. Each walkthrough uses a fixed example. Use **Open playground** on a lesson to edit the code and run your own inputs.

Bookmarks, completion, theme and view mode live in browser local storage under `algo-atlas.study.v1`. Clearing site data removes them. If storage is blocked, the session still works in memory.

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
| `library/` | Browse, search, topic filters, progress overview, cards and schematic illustrations |
| `lesson/` | Reading view, code copy, next lesson and completion action |
| `playground/` | Code editors, per-lesson drafts, QuickJS worker, benchmark instrumentation, shared growth chart and example tests |
| `study/` | Injectable state service that owns saved IDs, preferences and persistence |
| `shared/` | Controls used by more than one feature |
| `visualizers/` | Topic-specific step generators, shared playback controls, diagrams and tests |

The library, bookmarks, progress and topic routes share a browsing component. A lesson route validates the ID and resolves that topic’s content before rendering. Keep state transitions in the owning class, derive display state with computed signals, and use pure functions for deterministic algorithm logic. Prefer composing small components over adding a base component.

## Extend the curriculum

1. Add metadata to `src/app/catalog/lessons/<topic>.ts`. Pick a unique kebab-case ID. Saved progress and deep links use that ID. Array order controls the next lesson.
2. Add the same key to `<topic>.details.ts`. Include assumptions, a worked example, a complete TypeScript snippet, a runnable sample and a challenge. State the meaning of each complexity variable and qualify average or amortized bounds. Supply six increasing sizes, a benchmark factory that prepares fresh inputs and a model consistent with the scenario. Set `upperBoundModel` when plotting a loose search bound.
3. For a new topic, register its icon, metadata and dynamic imports for lesson content and demos in `catalog/catalog.ts`. Topic navigation and counts derive from this registry. Choose its diagram and palette in `library/diagram.*`.
4. Add the ID to `visualizers/traces/<topic>.ts`. Write a pure function that records an initial example, intermediate steps and the final result. Use `frame`, `row`, `bars`, `grid` and `graph` from `visualizers/trace.ts` to snapshot state as the algorithm runs. Add a test for the intermediate decisions and the result. The demo player loads only the selected topic and handles playback for both the library and the lesson.
5. Add an independently worked answer to `playground/execute.spec.ts`. Use `runExample` from `playground/example-testing.ts` in tests for boundary inputs. Check that the diagram, caption, worked example and playground describe consistent decisions and results.
6. Run `npm run verify`. The type check compiles the examples. The tests execute them in QuickJS, compare their printed answers and exercise every benchmark size. Follow the [browser checks](CONTENT-AUDIT.md#browser-checks) for rendering and interaction.

See [DESIGN.md](DESIGN.md) for styling, accessibility and responsive conventions.

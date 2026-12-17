# AlgoAtlas curriculum audit

## 17 December 2026 verification

The 1.2.1 release review cross-checked the curriculum against authoritative algorithm references and JavaScript language documentation. With stair 2 unavailable, stair 3 has one valid route, `[1, 2]`; the route `[1, 1, 1]` touches the broken stair and is therefore invalid.

### Authoritative references checked

- [NIST Dictionary: binary search](https://xlinux.nist.gov/dads/HTML/binarySearch.html), including the ordered-input and logarithmic-time requirements
- [NIST Dictionary: Huffman coding](https://xlinux.nist.gov/dads/HTML/huffmanCoding.html), including prefix-code construction and optimal frequency merging
- [NIST Dictionary: Dijkstra's algorithm](https://xlinux.nist.gov/dads/HTML/dijkstraalgo.html), including the nonnegative-weight requirement
- [MDN: Number.isSafeInteger](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger), used to verify safe-integer assumptions and fixed-width JavaScript behavior

Reviewed on 15 December 2026. The review covered 100 lessons across 12 topics, their worked examples and challenges, displayed TypeScript, benchmark scenarios, card illustrations and interactive walkthroughs. Lesson IDs and routes stayed unchanged.

## What changed

| Topic | Lessons | Corrections and checks |
| --- | ---: | --- |
| Sorting | 8 | Used the nine-bar Bubble Sort input throughout. Kept the Insertion Sort key outside the moving gap. Checked empty arrays, duplicates, heap order, counting offsets and the stable ones pass in Radix Sort. |
| Searching | 8 | Aligned insertion positions with values, including the end slot. Corrected Quickselect’s first partition to `[3, 1, 4, 6]`. Binary Search on the Answer now checks its upper bound and returns `null` for empty or infeasible ranges. |
| Arrays & Hashing | 10 | Defined half-open prefix ranges, rejected invalid indices and noninteger or unsafe shifts, and clarified the complement lookup in Two Sum. Rotation arrows now precede the exchange. |
| Strings | 8 | Kept whole Unicode code points in palindrome and common-prefix scans. Rejected unsupported letters in lowercase grouping. Showed the KMP fallback and the retained suffix separately. Made Rabin–Karp’s collision checks visible to the step counter. |
| Linked Lists | 9 | Aligned list merging with the displayed link changes. Made the no-cycle result explicit and highlighted the least recently used key before eviction. Explained the head and tail views of the same sentinel. |
| Stacks & Queues | 9 | Clarified the expected closing bracket, duplicate minima, queue order and the missing-neighbor marker. Kept the histogram’s final zero out of the stack and gave it zero visual height. |
| Trees & Heaps | 10 | Used one seven-node tree for all four traversals. Matched the lookup, validation, depth and common-ancestor examples to their diagrams. Distinguished subtree height from node depth and corrected the heap and trie illustrations. |
| Graphs | 9 | Aligned the four-element Union-Find example with path shortening. Corrected the spanning-tree exchange arguments and Prim’s updates for visited vertices. Clarified vertex order, negative self-loops and cycle results. |
| Dynamic Programming | 8 | Matched Climbing Stairs and Edit Distance to their demos. Distinguished the empty string ε from the empty set and marked the table cells used by each recurrence. Clarified that the subsequence functions return lengths. |
| Greedy | 6 | Specified meeting, jump and capacity assumptions. Started Fractional Knapsack with unsorted items, then accounted for the final fraction by weight and value. |
| Backtracking | 6 | Used the same Word Search board and Sudoku clues in the walkthroughs and playground. Explained the failed first Sudoku guess and labeled zero-based queen placements. Distinguished loose upper bounds from measured search work. |
| Math & Bits | 9 | Corrected the two-step GCD argument to track the divisor. Clarified why sieving starts at the prime’s square, how odd exponents are handled and which values fit an unsigned 32-bit word. |

## Verification results on 15 December 2026

`npm run verify` passed. Lint and the production build succeeded. Strict TypeScript compilation covered all 100 displayed implementations together with their sample expressions and benchmark factories. All **510 tests across 17 files** passed.

- [Playground tests](src/app/playground/execute.spec.ts) compare all 100 printed results with independently specified answers and exercise six sizes per lesson, covering 600 benchmark points. The Rabin–Karp collision case counts 20 steps at size 8 and 600 at size 48.
- [Trace checks](src/app/visualizers/trace.spec.ts) cover every frame. They check indices, grid shape, graph endpoints, highlighted links and the array after each indicated swap. [Topic tests](src/app/visualizers/traces/) check algorithm decisions and answers, including the three kinds of Sudoku constraints.
- [Card checks](src/app/library/diagram.spec.ts) compare search inputs and tree states with the walkthroughs. [Player tests](src/app/visualizers/algorithm-demo.spec.ts) cover playback, graph descriptions and bar scaling. [Chart tests](src/app/playground/growth-chart.spec.ts) cover input spacing, units, model labels and zero measurements.
- Additional one-time checks compared implementations with independent calculations on bounded inputs, including repeated keys, short Unicode strings, small knapsack and scheduling problems, disconnected graphs and signed bit patterns.

## Browser checks

The original browser pass used the production build in headless Chrome. It covered all 100 cards, 100 lesson routes, 100 playgrounds and 926 demo frames. The checks found no remaining page overflow, missing diagrams, missing captions or playback errors.

The [testing lab](TESTING.md) describes the current automated suite. Run `npm run test:e2e` for a representative set of browser journeys and accessibility scans. The full visual review above was a separate, one-time audit. Repeat the checks below for changed lessons and controls.

To repeat the main checks locally, run `npm start` and open [the library](http://localhost:4200).

1. At 320 px, expand the library with **Show more**. Check the heap, cycle and search illustrations. Move through each demo with **Next step** or the timeline. Check the caption, visible values, highlights and **Replay** on the last frame.
2. Try play, pause, speed changes, previous, next, reset, arrow keys, Home and End. Switch lessons during playback. The new lesson should start paused at step one.
3. Check light and dark themes, reduced motion, tablet and desktop layouts, and the desktop sidebar in both positions. Look for clipped labels, overlapping numbers and controls shifting between steps.
4. Open **Playground**. Check that the example finishes, select **Steps** and **Runtime**, and read all six points. Compare Quickselect’s one-pass equal-key case with Sudoku’s loose search bound.

## Interpreting the results

Examples assume the input domains stated in each lesson. Unicode code points can differ from user-perceived characters. KMP, Rabin–Karp and the string dynamic programming examples use UTF-16 code units. Randomized Quickselect may choose different pivots in the playground while the walkthrough replays fixed choices.

Operation counts include function entries and loop iterations in the implementation. Built-in work can be hidden and short timings can round to zero. A scaled reference curve helps compare shapes. The checks establish the reported results for the tested inputs and browser, without proving every input or every browser behaves identically.

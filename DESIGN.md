# AlgoAtlas design system

Use the library, a lesson, and the progress page as reference screens. Keep primary content readable, make algorithm state visible, and reserve strong color for actions, selection and diagrams.

## Styling layers

| File | Ownership |
| --- | --- |
| `src/styles/_tokens.scss` | Semantic color, font, radius, shadow and shell variables for both themes |
| `src/styles/_base.scss` | Local fonts, document defaults, focus rings and reduced motion |
| `src/styles/_controls.scss` | Shared panel, button, label and difficulty treatments |
| `src/styles.scss` | Global Sass entry, loaded once by the application builder |
| `src/tailwind.css` | Tailwind utilities and theme aliases mapped to the same CSS variables |
| Feature SCSS | Layout and visual rules unique to that component |

The builder processes Tailwind through PostCSS in its own CSS entry and compiles Sass separately. This keeps the [Angular Tailwind integration](https://angular.dev/guide/tailwind) independent of Sass preprocessing. Styles use cascade layers so utilities can adjust shared controls. Write complete utility names in templates for static detection.

## Color and type

Use `--canvas` for the page, `--surface` for raised areas, `--soft` for quiet controls and `--line` for boundaries. Use `--ink` for titles, `--text` for reading and `--muted` for metadata. Violet indicates interaction. Use `--brand` on text, `--accent` for a filled action and `--tint` for selection. The dark theme overrides these variables on the document root. Add any new shared color in both modes.

Inter is the default typeface. Use JetBrains Mono for implementations, array labels and Big O expressions. Keep one h1 per page, h2 for sections and h3 for cards. Use the short uppercase `.eyebrow` label sparingly. Let lesson explanations wrap. Code blocks scroll horizontally within their panel.

## Building blocks

- Use Tailwind flex, grid and spacing utilities on a 4 px rhythm. Prefer 8–12 px between controls, 16–20 px between cards and 24–32 px between sections.
- Use `.panel` for a bounded content surface and `.btn`, `.btn.primary` or `.icon-btn` for actions. Use links for destinations. Provide an accessible name on icon buttons and `aria-pressed` for toggles.
- Import individual Lucide icons. Use 16–20 px icons for controls. Keep the bookmark button separate from the card link.
- Render `.level` with its text and matching `data-level` attribute. Easy uses green, Medium amber and Hard rose. Pair completion color with a check mark.
- Topic diagrams use a pale dotted field and a single hue. They are decorative. Keep instructional text in the lesson. Interactive charts need a textual description, playback controls and visible values.
- The demo uses a dark indigo field, violet bars and mint comparisons. Keep a swap indicator and text explanation so color is supplementary.

## Responsive and interaction checks

The sidebar switches to a modal drawer at 990 px. Card columns follow the available content width, with two columns below 830 px and one below 590 px. Test at 320 px, tablet width, and desktop with the rail both open and closed. Check long titles and complexity expressions. Keep the document free of horizontal overflow.

Check both themes, keyboard-only navigation, focus visibility, empty results and reduced motion. Playback starts on request. Provide pause, step and reset controls. Keep feedback near the initiating action. Follow [Angular accessibility guidance](https://angular.dev/best-practices/a11y) when extending controls.

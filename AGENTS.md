# angular-algorithm

Use [DESIGN.md](DESIGN.md) as the design reference for future UI changes. Extend the shared semantic tokens and controls in `src/styles/`, keep layout utilities in templates, and scope feature-specific SCSS to its component. Check light and dark themes and narrow layouts.

Follow the feature structure in [README.md](README.md) and the [Angular style guide](https://angular.dev/style-guide). Keep lesson IDs stable because routes, bookmarks and progress reference them. Keep lesson details lazy and algorithm logic independently testable.

`npm run verify` runs linting, type-checks displayed examples, runs unit tests and builds the app.

# Project instructions

## Stack

- Use TypeScript for application code. Do not add new JavaScript application files.
- Build the browser application with React and Vite. Keep application code in TypeScript/TSX.
- Use Vitest for unit tests and Playwright for browser end-to-end tests.
- Use Biome for linting and formatting; do not add ESLint or Prettier.

## Quality

- Put calculations and date/period handling in testable modules, separate from DOM rendering.
- Keep React components presentation-focused and as small as practical. Move persistence, state transitions, form parsing, date handling, derived view data, and chart/category calculations into testable modules or hooks; pass components ready-to-render data and callbacks as props.
- Keep component-returning functions streamlined and compact: prepare values before JSX, compose small named child components, and extract nontrivial formatting or repeated markup into auxiliary functions/components. Avoid deeply nested conditional JSX and keep handlers out of markup when they contain more than a simple callback.
- Add unit tests for monthly value aggregation, missing values, and month comparison boundaries.
- Add end-to-end coverage for the monthly dashboard, changing months, and recording category values.
- Run type checking, unit tests, e2e tests, and production build before calling a change complete when the environment supports them.
- Before every commit, review the changed behavior against unit, e2e, and mutation-test coverage. Add missing tests and run `npm run test:mutation` when financial, category, persistence, or aggregation logic changes; record why an applicable test was skipped.
- Before every commit, run `npm run precommit`. It must complete the dependency vulnerability audit, e2e tests, linting, and formatting check successfully.
- Use accessible labels and semantic controls for interactive UI.
- All user-facing text must always come from the localization files for the active locale. Do not hardcode interface text in React components, hooks, or other application modules; add a message key to every supported locale when introducing new text.
- Keep financial record persistence behind an asynchronous repository interface. Dashboard UI and state hooks must not access localStorage or a database adapter directly; add a repository implementation when changing storage backends.

## Product behavior

- Financial values are stored as numbers in euros and displayed with two decimal places.
- Categories can be nested; monthly values are entered for leaf categories and parent totals are derived.
- Compare a month with the immediately preceding month. Missing category values remain visible as missing.
- Keep the dashboard focused on the monthly category tracker; do not reintroduce transaction, budget, or account-management surfaces without updating the product requirements.

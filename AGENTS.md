# Project instructions

## Stack

- Use TypeScript for application code. Do not add new JavaScript application files.
- Build the browser application with React and Vite. Keep application code in TypeScript/TSX.
- Use Vitest for unit tests and Playwright for browser end-to-end tests.
- Use Biome for linting and formatting; do not add ESLint or Prettier.

## Quality

- Put calculations and date/period handling in testable modules, separate from DOM rendering.
- Keep React components presentation-focused and as small as practical. Move persistence, state transitions, form parsing, date handling, derived view data, and chart/category calculations into testable modules or hooks; pass components ready-to-render data and callbacks as props.
- Add unit tests for financial calculations, date boundaries, and category aggregation.
- Add end-to-end coverage for the core dashboard, period switching, and creating entries.
- Run type checking, unit tests, e2e tests, and production build before calling a change complete when the environment supports them.
- Before every commit, run `npm run precommit`. It must complete the dependency vulnerability audit, e2e tests, linting, and formatting check successfully.
- Use accessible labels and semantic controls for interactive UI.
- All user-facing text must always come from the localization files for the active locale. Do not hardcode interface text in React components, hooks, or other application modules; add a message key to every supported locale when introducing new text.

## Product behavior

- Financial amounts are stored as numbers in euros and displayed with two decimal places.
- Entries have a date, income/expense type, category, and optional subcategory.
- Month and year comparisons use the matching prior month or prior calendar year.
- Do not silently drop entries when changing the selected period.

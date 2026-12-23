# Ledger

A personal finance dashboard for tracking income and expenses by month, with category and subcategory labels and calendar year comparisons. Built with React, TypeScript, and Vite.

## Run

```sh
npm install
npm run dev
```

`npm run serve` starts the Vite server bound to `127.0.0.1`.

Entries are saved in browser local storage. The initial demo data is provided when no saved entries exist.

## Checks

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run lint
npm run format:check
npm run build
```

## Coverage

- Unit tests cover calculations, category aggregation, month/year boundaries, percentage changes, and date validation.
- Playwright end-to-end tests cover dashboard rendering, period navigation, entry creation and persistence, and empty periods.

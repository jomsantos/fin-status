# Ledger

A small monthly category value tracker built with React, TypeScript, and Vite. Add categories, enter their values once a month, and compare them over time.

## Run

```sh
npm install
npm run dev
```

`npm run serve` starts the Vite server bound to `127.0.0.1`.

Values are stored in browser localStorage behind an asynchronous repository interface. The requirements are in [docs/product-requirements.md](docs/product-requirements.md).

## Checks

```sh
npm run check
npm test
npm run precommit
npm run build
```

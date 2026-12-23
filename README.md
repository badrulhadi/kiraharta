# Kira Harta

A personal wealth calculator for Malaysia. See your net worth, check your financial health, and estimate how your investments could grow by retirement.

It works in English and Bahasa Melayu. Your data stays in your browser. There is no account and no server.

## What it does

- **Overview:** net worth, six financial health scores and your projected retirement income
- **Assets:** EPF, ASB, Tabung Haji, bank savings, investments, gold, property and cars
- **Loans:** PTPTN, car, home and personal loans, with balances worked out for you
- **Growth:** a graph of what your investments could be worth each year until you retire
- **Profile:** your salary, expenses and retirement assumptions, plus backup and restore

You can install it like an app on Android and iPhone. The steps are in Profile.

Projections are estimates, not financial advice.

## Run it

You need [Node.js](https://nodejs.org) 26, the version used for releases.

```bash
npm install
npm run dev
```

Then open the address it prints. To try it on a phone on the same Wi-Fi, run `npm run dev -- --host` and open the network address.

| Command | What it does |
|---|---|
| `npm test` | Runs all tests |
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run suggestions` | Lists suggested rates that are due for a check |

## Your data

Everything is saved in the browser you use, so another browser or device starts empty. Clearing the browser's data deletes it. Use **Profile → Back up** to save a file, and **Restore** to load it elsewhere. The file isn't encrypted, so keep it somewhere private.

## Release

Pushing to `main` makes Cloudflare Pages test, build and publish the site to https://kiraharta.pages.dev. If a test fails, the current version stays up. The project's settings in Cloudflare are:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm test && npm run build` |
| Build output directory | `dist` |
| Root directory | Empty |
| Environment variable | `NODE_VERSION` = `26` |

## Built with

React, TypeScript, Vite, Tailwind CSS and Dexie (IndexedDB).

## More detail

[docs/SPEC.md](docs/SPEC.md) covers every screen, formula, data rule and known limit, with steps for common changes. Read it before changing how the app works.

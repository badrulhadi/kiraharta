# Kira Harta

Guidance for working with code in this repository.

Kira Harta is a personal wealth calculator for Malaysia: net worth, assets, loans, financial health and projected retirement. It is a responsive React web app with no backend. All data stays in the browser. Its calculations started from a couple's Excel dashboard.

`docs/SPEC.md` describes every screen, rule, formula and known limit. Read it before changing behaviour, and update it in the same change.

## Commands

```bash
npm run dev                                    # dev server
npm run build                                  # type check, then production build into dist/
npm test                                       # all tests, once
npx vitest run src/domain/finance.test.ts      # one file
npx vitest run -t "matches the spreadsheet"    # tests whose name matches
npx tsc --noEmit                               # type check only
npm run suggestions                            # suggested values that need checking
```

There is no linter. Tests cover calculations, form parsing and backup files in Node. There are no component tests, so check UI changes in a browser at phone and desktop widths, in light and dark mode.

If the page goes blank after dependencies change, restart the dev server. Vite's dependency cache is stale.

## Deployment

Pushing to `main` makes Cloudflare Pages test, build and publish `dist/` to https://kiraharta.pages.dev. Its settings are in the Cloudflare dashboard and listed in `README.md`. Browsers keep saved data per address, so changing the address leaves users' data behind.

`base: './'` in `vite.config.ts` keeps asset paths relative, so the app also works from a subfolder. Don't use paths starting with `/` for assets, except in `index.html`, where Vite makes them relative.

## Architecture

Dependencies point one way: `features` → `forms` → `data` → `domain`. `format.ts` (text formatting) and `language.ts` (`t('English', 'Malay')`) can be used by any layer.

- **`src/domain`**: pure calculations with no React or storage. Functions take the date as an argument, never reading the clock, so tests are repeatable.
- **`src/data/db.ts`**: the only module that knows storage is Dexie (IndexedDB), so it can be replaced for a mobile app. Screens read through `useRecords()`, which returns `undefined` while loading and `null` when the browser blocks storage. `App.tsx` handles both and passes `records` down.
- **`src/data/local.ts`**: small settings in localStorage, such as the theme. Add new keys to its `Key` type, and decide whether Clear all data (`Backup.tsx`) should remove them.
- **`src/features/*`**: one folder per screen. There is no router: `useScreen.ts` holds the current screen, and `go(screen)` switches, updates the browser's history and scrolls to the top.

### Language

Every text the user sees must be in both languages, side by side: `t('English', 'Malay')`. Call it while rendering or handling an event, not in module constants, which would keep the first language. Level, group and screen IDs stay in English in the code, and `levelName`, `groupName` and `title` give what is shown. Use the Malay terms listed in section 2 of the spec.

### Data rules

- Every record has a `profileId`, always `PROFILE_ID` (`'me'`) for now. Keep it on new record types so more profiles can be added later.
- `records.profile` is `null` until the user saves one. Net worth must still work then. Health scores and retirement need a profile.
- Rates are stored as fractions (`0.055`), but forms hold percentages as text (`'5.5'`).
- `Asset.monthlyContribution` is an amount or `'epf'`, which derives it from gross salary and the profile's EPF rates. Only EPF may use salary (`isEpf` in `assetForm.ts`).
- Loan balances are calculated from the loan terms and never stored. They assume every instalment was paid on time.
- `Profile.monthlyExpenses` includes loan instalments, as the user asked. Retirement uses `expensesWithoutLoans`, because loans still owed by then are taken off net worth instead. Backup version 1 and Dexie versions before 4 left instalments out, so both are converted with `includeInstalments`.
- When a record's shape changes, update three places together: `domain/types.ts`, the strict schema in `data/backup.ts` (raising `VERSION` and still reading older files), and the Dexie version in `db.ts` if existing data or indexes need it.

### Calculations

- `finance.ts` holds balances and the retirement projection. `health.ts` turns a `Summary` into six metrics on one scale: Weak, Fair, Strong, Excellent. A metric without meaning, such as a ratio with no income, has a `null` value or level instead of a misleading score.
- `whatIf.ts` treats extra savings as one more investment and calls `projectRetirement`, so the Retirement and Overview screens can't disagree. What-if changes are never saved.
- `growth.ts` gives the Growth screen's yearly values. They end on the same investment values as `projectRetirement`. `projectChange` gives them for Try a change, whose changes are never saved.
- `data/sample.ts` holds the spreadsheet's first profile, for tests only. The "matches the spreadsheet" tests protect parity with it.
- Three differences from the spreadsheet are deliberate: retirement expenses leave out loan instalments, liquid assets above 65% of net worth score Fair, and new profiles start with a 4% passive income rate, not 4.5%. `sample.ts` keeps 4.5% for the parity tests.

### Suggested values

`src/data/suggestions.ts` holds every suggested rate and default that new data can make out of date, with its explanation, source, last check and next review date. It also holds EPF's Basic Savings table (`epfBasicSavings`), which changes every January until 2030. EPF's site blocks automated reading, so ask the user to paste the new table. Never hard-code any of these elsewhere. When asked to update them, run `npm run suggestions`, check each due value against its source, and show the user the proposed changes before editing. Keep rates cautious: at or a little below the recent average. Changes affect new records only.

### Forms

Each form has a `*Form.ts` file with a zod schema that transforms text fields into a domain record, plus defaults and presets. Problems are reported inside the transform so that all of them show at once. `forms/parse.ts` parses amounts and rates, and `domain/dates.ts` handles dates. Give ringgit fields the `amount` prop, which adds commas while typing.

An open `FormDialog` has its own browser history entry (`formHistory.ts`), so Back closes the form, not the screen. Pass it `dirty`, so Back and Esc can ask before dropping changes. It calls `onClose` directly instead of listening for the dialog's `close` event, which can arrive late and swallow the next click.

Unsaved profile edits live in a ref in `App.tsx`, so switching screens keeps them. Anything that replaces all records must also clear that draft (`onReplaced` in `ProfileScreen.tsx`).

### Styling

Tailwind CSS 4 is configured in `src/index.css`; there is no config file. Use the colour tokens there (`bg-card`, `text-muted`, `bg-own`, `bg-owe`), which have separate light and dark values, and not `dark:` variants. Shared card and button classes are in `src/ui.ts`. Money and percentages go through `src/format.ts`.

The theme is `data-theme` on `<html>`, set by an inline script in `index.html` before first paint. `ThemeSwitch.tsx` reads the same `theme` key in localStorage, so change them together.

The `lg` breakpoint switches between bottom tabs and the sidebar. On phones the fixed tabs cover the bottom of the page, so anything scrolled into view needs a bottom scroll margin such as `scroll-mb-28`.

## Product decisions

- Health scores use plain names, with the spreadsheet's three groups as headings and its standard term in each score's pop-up. They keep one four-level scale instead of the spreadsheet's grades.
- Every screen says that we never see the user's data (`PrivacyNotice.tsx`). Before adding anything that sends data out, such as analytics or error reporting, ask the user and correct that note. Cloudflare Web Analytics counts visits, which the note mentions.
- No backup reminder on Overview. The user removed it. The last backup date shows in Profile.
- Get started on Overview must never bother existing users. It shows only without an asset or a profile, and can be hidden.
- No offline support for now, because the user releases often. See the spec's open decisions before adding it.
- Leave out cash flow tracking and net worth history. The user removed them. The Growth screen's graph shows predicted investment growth only.
- The Retirement screen (`features/retirement`, `whatIf.ts`) is hidden, not deleted, because it may return. Growth has its tab. Keep it compiling and its tests passing.
- Overview is for financial health, net worth, assets, liabilities, projected retirement and the EPF savings check.
- Keep the colour blend subtle: strong only on net worth, faint elsewhere.

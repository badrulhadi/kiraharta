# Kira Harta specification

What the app does, the rules behind its numbers, and how to change it safely. Update this file in the same change as the behaviour it describes.

Suggested rates and their sources live only in `src/data/suggestions.ts`.

## 1. Purpose and scope

Kira Harta is a personal wealth calculator for people in Malaysia. It answers four questions:

- What am I worth today?
- How healthy are my finances?
- How could my investments grow?
- What passive income could I have when I retire?

It is a responsive web app for one person, in English and Bahasa Melayu, using ringgit. It has no account and no backend.

**Left out on purpose:** cash flow tracking, net worth history, backup reminders, and any overall health grade. One combined grade would hide weak scores and has no agreed formula.

**Kept possible for later:** more than one profile, and a mobile app.

## 2. Terms

| Term | Meaning |
|---|---|
| Liquid | Could be turned into cash within days |
| Investment | An asset ticked "Count towards retirement". It grows and is included in projections |
| Investable | Every asset that is liquid, an investment, or both |
| Flat rate | Interest on the original loan amount for the whole term |
| Reducing balance | Interest on what is still owed |
| Passive income rate | Share of investments taken as income each year |
| Today's money | A future amount with inflation removed |

### Malay terms

Use these words so every screen matches:

| English | Malay | English | Malay |
|---|---|---|---|
| Net worth | Nilai bersih kekayaan | Contribution | Caruman |
| Liquid | Cair | Instalment | Ansuran |
| Expenses | Perbelanjaan | Flat rate | Kadar rata |
| Passive income | Pendapatan pasif | Reducing balance | Baki berkurangan |
| Gross, net salary | Gaji kasar, gaji bersih | Backup, restore | Sandaran, pulihkan |
| Weak, Fair, Strong, Excellent | Lemah, Sederhana, Kukuh, Cemerlang | Growth (the screen) | Unjuran |
| EPF Basic Savings | Simpanan Asas KWSP | EPF savings check | Semakan simpanan KWSP |

## 3. Screens

There is no router. `useScreen.ts` holds the current screen and ties it to the browser's history. Back returns to Overview from any other screen, then leaves the app. Tabs are at the bottom on phones and in a sidebar from 64rem wide. The logo and name are in the header on phones and in the sidebar on larger screens.

Every screen also has:

- **The language button.** It names the language it switches to: BM or EN. The first visit uses the browser's language, Malay if that is Malay and English otherwise, and then the user's choice is remembered. Switching keeps the screen and unsaved profile edits.
- **The dark mode switch.** On phones it shows only the icon. The app follows the device until the user chooses, then remembers that choice.
- **"Private: we never see your data",** which opens a notice (`PrivacyNotice.tsx`): data is calculated and saved only in this browser, needs a backup, and visits are counted. Keep it true when the app changes. Cloudflare Web Analytics counts the visits, switched on in the Cloudflare dashboard, with no code in the app. It uses no cookies and gets nothing the user enters.
- **A message instead of the content** when the browser blocks storage, which private browsing can cause.

### Overview (`features/overview`)

- **One net worth card** with the total assets and total liabilities behind it. The totals always show, and each opens to list its items, largest first. Their bars share one scale.
- **Financial health:** six scores in three groups. Each opens to show a question, advice and a "How this is scored" pop-up.
- **EPF savings check:** Akaun Persaraan compared with EPF's Basic Savings for the user's age. It is separate from the health scores.
  - It uses only Akaun Persaraan, because EPF's target leaves out the other accounts. It is never estimated from the total.
  - It shows with an EPF asset and a profile, for ages 18 to 54. At 55 EPF merges the accounts. Without the balance, it offers to add it.
  - It leads with Below, On or Above target, then the difference, and a bar with a line at the target. The target is mid-bar unless savings are far past it.
- **Retirement card:** passive income a month is the main figure, followed by expenses, the shortfall or surplus, and projected net worth.

| Situation | What shows |
|---|---|
| No assets or no profile | The Get started card |
| No profile, and Get started was hidden | Net worth still works. A prompt replaces the scores and the retirement card |
| Expenses are used up by loan instalments | A prompt to check expenses replaces the retirement card |

**Get started** guides new users through adding assets, loans and a profile, and ticks each one off.

- It goes away once there is an asset and a profile. Loans don't count, because many people have none. **I have no loans** ticks that step.
- **Hide this** keeps it hidden in this browser until all data is cleared.
- **Restore a backup** shows only while nothing has been added, and opens Backup in Profile.

### Assets (`features/assets`)

- Total, then Liquid and Non-liquid lists. Choosing an asset edits it.
- Presets: EPF, ASB, Tabung Haji, Bank, Investment, Gold, Property and Car. They fill in typical settings and keep a balance already typed.
- **EPF** (or KWSP) can work out its contribution from salary. No other asset can.
- **Cars and property**, recognised by name, ask for a market value. Liquid and Count towards retirement are switched off and locked. Names such as "House deposit" or "Property fund" are treated as savings (`isCarOrProperty`).
- Return and contribution are asked only for investments.
- The EPF form has an optional Akaun Persaraan balance, for the EPF savings check on Overview. It can't be more than the total.

| Preset | Liquid | Counts towards retirement | Contribution |
|---|---|---|---|
| EPF | No | Yes | From salary |
| ASB, Tabung Haji, Bank, Investment | Yes | Yes | RM 0 |
| Gold | Yes | No | Not asked |
| Property, Car | No, locked | No, locked | Not asked |

### Loans (`features/loans`)

- Total owed and monthly instalments, then each loan with its balance, end date and progress.
- Presets are in the table below. Picking one keeps an amount and start date already typed.
- The form previews the instalment and balance once every field is valid.
- Paid-off loans stay listed but don't count towards any total.

| Preset | Method | Length |
|---|---|---|
| PTPTN | Flat | 15 years |
| Car loan | Flat | 7 years |
| Home loan | Reducing | 30 years |
| Personal loan | Flat | Not filled in |

Suggested returns and loan rates for all presets come from `suggestions.ts`. A personal loan has none.

### Growth (`features/growth`)

- A graph of the predicted total of all investments, one point a year from today to retirement age.
- A second line shows today's savings plus contributions, so the gap is what returns add.
- Moving along the graph with a finger, mouse or arrow keys changes the figures above it.
- A table lists every year, and a card lists each investment's result.
- At or past retirement age, it shows the next 10 years without contributions.
- With more than one investment, a tick box beside each one in the card chooses what the graph and figures include. All start ticked, and the choice is never saved. Unticked ones stay in the list with their results.
- **Try a change** (`TryChange.tsx`) has three number boxes with − and + buttons (`Stepper.tsx`): extra savings up to RM 100,000 a month, a yearly raise in contributions up to 10%, and the retirement age up to 75. Valid numbers apply while typing. On leaving the box, a number past a limit moves to the limit and an empty box goes back to the plan. The graph, figures and investment list follow it, and a dotted line keeps the current plan.
  - Nothing is saved. Reset or leaving the screen returns to the current plan.
  - One info button by the title explains the three boxes.
  - The result names its age and year. The difference is shown only when both plans end in the same year.
  - It is left out at or past retirement age, because contributions have stopped.
- Loans are not taken off here.
- Needs a profile and at least one investment. Otherwise a prompt shows.

### Profile (`features/profile`)

- The nickname identifies the profile. It isn't shown elsewhere while there is only one.
- Personal details, salaries, monthly expenses, EPF rates and retirement assumptions.
- Expenses must be at least the current loan instalments.
- Unsaved edits survive switching screens, but not closing the page.
- Suggested values have an info button that explains them. Net salary has one that links to payroll.my.
- Back up, restore and clear all data. Replacing existing data and clearing both ask first.
- Install the app, when the browser allows it (section 7).

### Retirement (`features/retirement`), hidden

A what-if screen with sliders and ways to close the retirement gap. It is hidden because Growth took its tab, but its code and tests are kept. To bring it back, add it to `screens` in `App.tsx` and render `RetirementScreen`. Six tabs won't fit the five-column phone layout without a change.

### Forms (`src/forms`)

- Assets and loans are added and edited in a dialog, which sits at the bottom of the screen on phones. The page behind it can't scroll.
- All problems show at once, next to their fields. If saving fails, the form stays open and says so.
- Deleting asks first and can't be undone.
- **Back closes the form and stays on the same screen.** While a form is open it has its own entry in the browser's history (`formHistory.ts`).
- Back and Esc ask before dropping changes. Pressing again closes the form. Cancel and the X close it straight away.

## 4. Data

Types are in `src/domain/types.ts`.

**Profile:** nickname, birth year, gross and net monthly salary, EPF employee and employer rates, monthly expenses, retirement age, inflation rate, passive income rate.

**Asset:** name, balance, liquid, investment, yearly return, a monthly contribution that is an amount or `'epf'`, and for EPF an optional Akaun Persaraan balance (`epfRetirement`).

**Loan:** name, method (flat or reducing), original amount, yearly rate, length in whole or half years, start date.

Rules:

- Assets and loans carry a `profileId`. For now it is always `'me'`, which is also the profile's own ID.
- Rates are stored as fractions (`0.055`). Forms show percentages (`5.5`).
- Monthly expenses **include** loan instalments.
- Loan balances and instalments are calculated, never stored.

### Input rules

| Input | Accepted |
|---|---|
| Amounts | 0 or more, up to 12 digits and 2 decimals. "RM", commas and spaces are ignored. Commas are added while typing |
| Rates | 0 to 99.999%, up to 3 decimals |
| Names | Required, up to 60 characters |
| Loan amount | Above 0 |
| Loan length | 0.5 to 50 years, in half years |
| Loan start date | From 1950, not in the future |
| Birth year | 10 to 100 years ago |
| Retirement age | 18 to 100 |
| Monthly expenses | Above 0 |

## 5. Calculations

All are pure functions in `src/domain` that take the date as an argument.

### Basics (`finance.ts`)

| Result | Rule |
|---|---|
| Age | This year minus birth year |
| Net worth | All assets minus all loan balances |
| Flat instalment | amount × (1 + rate × years) ÷ months |
| Reducing instalment | amount × r ÷ (1 − (1 + r)^−months), where r is the yearly rate ÷ 12 |
| Flat balance | instalment × months left, including interest not yet due |
| Reducing balance | What is still owed after the instalments paid so far |
| EPF contribution | gross salary × (employee rate + employer rate) |
| Future value | Grows once a year. Contributions are added at each year end |

Loans assume every instalment was paid on time, one for each full month since the start date.

### Retirement (`projectRetirement`)

1. Years = retirement age − age, never below 0.
2. Projected net worth = future value of every investment − loans still owed at the start of the retirement year.
3. Passive income a month = projected net worth (never below 0) × passive income rate ÷ 12.
4. Expenses a month = (monthly expenses − current instalments) × (1 + inflation)^years.
5. Gap = expenses − passive income. Above 0 is a shortfall.

Instalments are left out of retirement expenses because loans still owed by then are taken off net worth instead. Results are in prices of the retirement year.

### Growth (`growth.ts`)

Uses the same future value for each year. The last point equals the investments in `projectRetirement`, before loans. A test checks this.

For Try a change, extra savings are one more investment that starts empty and earns the average return of current investments, weighted by balance, including any unticked on the screen. A yearly raise applies to every contribution, including EPF and extra savings, starting after the first year.

### Financial health (`health.ts`)

"Expenses" means monthly expenses, or current instalments if those are higher.

| Score | Standard term | Formula | Weak | Fair | Strong | Excellent |
|---|---|---|---|---|---|---|
| **Survival** | | | | | | |
| Emergency runway | Liquidity Ratio | liquid ÷ expenses | under 3 months | 3 to under 6 | 6 to under 12 | 12 or more |
| Accessible wealth | Liquid Asset to Net Worth Ratio | liquid ÷ net worth | under 10% | 10% to under 15%, or over 65% | 15% to 65% | none |
| **Flexibility** | | | | | | |
| Loan burden | Debt Service Ratio (DSR) | instalments ÷ net salary | over 45% | 35% to 45% | 10% to under 35% | under 10% |
| Debt against assets | Debt to Asset Ratio (Solvency) | total owed ÷ total assets | over 70% | 40% to 70% | 15% to under 40% | under 15% |
| **Wealth** | | | | | | |
| Wealth for your age | Net Worth to Income Ratio | net worth ÷ yearly gross salary | see below | see below | see below | see below |
| Financial independence | Financial Independence Ratio | investable × passive income rate ÷ yearly expenses | under 5% | 5% to under 50% | 50% to under 100% | 100% or more |

Wealth for your age, as the lowest multiple of yearly salary for each grade:

| Age | Fair | Strong | Excellent |
|---|---|---|---|
| 30 and under | 0.5 | 1.5 | 2.5 |
| 31 to 40 | 2 | 4.5 | 6.5 |
| 41 to 50 | 5 | 9 | 12 |
| 51 and over | 7 | 12 | 15 |

- The number shown is rounded, but never into a different grade. 5.96 months shows as 5.9, not 6 (`roundWithinGrade`).
- A score that can't be worked out, such as a ratio with no salary, shows "No score".
- Accessible wealth stops at Strong because holding more cash isn't always better. It has three bars instead of four.
- The grades are general guides from the original spreadsheet, not official limits.

### Differences from the original spreadsheet

- Retirement expenses leave out loan instalments.
- Liquid assets above 65% of net worth score Fair.
- New profiles start with a 4% passive income rate instead of 4.5%.
- One four-level scale replaces the spreadsheet's separate grades and tiers.

The "matches the spreadsheet" tests protect everything else.

## 6. Storage, backup and privacy

- Records are in IndexedDB, database `kiraharta`, through Dexie. `src/data/db.ts` is the only file that touches it.
- Small settings are in `localStorage`, through `src/data/local.ts`. `index.html` also reads the theme before the page first shows.
- Those settings are the theme (`theme`), the language (`language`), the last backup date (`last-backup`) and the Get started choices (`guide-hidden`, `no-loans`).
- **Clear all data** removes everything above except the theme and language.
- The app asks the browser to keep its data, but the browser can refuse.
- Nothing entered in the app is sent anywhere. The one outside link is payroll.my, which opens in a new tab.
- Backups are unencrypted JSON files. Restoring replaces everything in one step or changes nothing, and damaged or newer files, or files over 5 MB, are refused. The theme, language and Get started choices aren't in the file.

| Version | Current | Last change |
|---|---|---|
| Database | 4 | Loan instalments added to monthly expenses |
| Backup file | 3 | Akaun Persaraan balance added. Older files can still be restored, and version 1 gets its instalments added to monthly expenses |

## 7. Installing

The site can be installed as an app on Android, iPhone and computers. It is still the same website, and it **needs a connection to open**, because there is no offline support yet.

| Part | Where |
|---|---|
| Name, start page and icons | `public/manifest.webmanifest` |
| Icons | `public/`, listed below |
| Install button and detection | `src/install.ts` and `features/profile/Install.tsx` |
| Status bar colour | `ThemeSwitch.tsx` copies the page colour into the `theme-color` tag |

What the Install card shows:

| Browser | Shows |
|---|---|
| Offers installing, such as Chrome | An Install button |
| Android without an offer | Steps for the browser's menu |
| iPhone and iPad | Steps for Add to Home Screen, with a backup first |
| Already installed, or can't install | Nothing |

On Android, the app shares its data with the browser that installed it. On iPhone, it starts empty, so data is moved with a backup file.

`icon.svg` is the source of every icon. When it changes, export the PNG files again:

| File | Size | Shape | Used for |
|---|---|---|---|
| `icon.svg` | Any | Rounded, clear corners | Browser tab, and the logo on the page |
| `icon-192.png`, `icon-512.png` | 192 and 512 | Rounded, clear corners | Installing |
| `icon-maskable-512.png` | 512 | Full square, no transparency | Android, which crops it. Keep the logo within the middle 80% |
| `apple-touch-icon.png` | 180 | Full square, no transparency | iPhone, which rounds the corners itself |
| `link-preview.jpg` | 1200 x 630 | Logo, name and a line in each language, centred | The preview when the link is shared, set in `index.html` with full addresses. Apps may crop it and keep an old copy |

## 8. Design rules

- Works from 375px wide, in light and dark mode, by touch, mouse and keyboard.
- Colours come from the tokens in `src/index.css`. Blue is what you own and orange is what you owe.
- Grades always show an icon and a word, never colour alone.
- Longer explanations go in a pop-up (`InfoPopup`), with one short line on the page.
- Wording is plain, with the standard term available for anyone who wants to look it up. In Malay, the English term follows in brackets.
- Projections say they are estimates, and which year's prices they use.

## 9. How to make common changes

**Add a field to a record**
1. Add it to `domain/types.ts`.
2. Add it to the form schema, defaults and `to…Form` function, then to the screen.
3. Add it to the schema in `data/backup.ts`, raise `VERSION`, and keep reading older files.
4. Add a Dexie version in `data/db.ts` if existing records need a value.
5. Test that a record is unchanged after opening and saving, and after backing up and restoring.

**Add or change text:** write both languages together, as `t('English', 'Malay')` from `src/language.ts`. Call it while drawing or handling an event, never in a constant made when the file loads, or it won't follow the switch. Longer-lived text, such as in `suggestions.ts`, is stored as `{ en, ms }`.

**Add an asset preset:** its name must work with `isEpf`, `isCarOrProperty` and `returnInfo` in both languages. A test checks this.

**Add a health score:** add it to `healthMetrics` with its limits as a constant, so scoring, advice and the pop-up share them.

**Update a suggested rate:** run `npm run suggestions`, check the source, then change `value`, both languages of `title` and `text`, `checked` and `review` together. Saved records keep their own rates.

**Add a screen:** create a folder in `features`, then add it to `screens` and the page in `App.tsx`.

**Add more profiles:** replace the fixed `PROFILE_ID`, choose a profile in `useRecords`, and stop backups from changing every owner to `'me'`.

**Release:** push to `main`. Cloudflare Pages tests, builds and publishes the site to https://kiraharta.pages.dev, and stops if a test fails. Browsers check for a new version each time the page loads. Saved data belongs to the address, so moving to another one means backing up and restoring. When a change converts saved data, back up from Profile first.

## 10. Tests

`npm test` runs the calculation, form, backup, suggestion and language tests. There are no screen tests, so check these by hand after a visual change:

- 375px and 1280px wide, in light and dark mode, in both languages
- A new user's path: Get started, then no profile, no assets, and no loans
- Adding, editing and deleting an asset and a loan
- Forms on a real iPhone, where Safari scrolls differently
- Installing, Back and backup downloads on a real Android phone and iPhone

## 11. Known limits

- **Cars and property are recognised by name.** "Myvi" isn't, and records saved or restored with other settings keep them until they are edited.
- **Projections are simple.** Salary, contributions and returns never change, and a full year of contributions is added even late in the year.
- **EPF contributions use the profile's rates** on the whole salary. The employer rate isn't adjusted when salary passes RM 5,000.
- **Flat-rate balances include future interest,** so settling early may cost less.
- **Dates are read when a screen opens,** so a page left open overnight shows the day before.
- **Names already saved aren't translated.** A preset saved as "Car" stays "Car" in Malay.
- **The installed app's description, the page description for search engines and the link preview's text are in English only.** The preview's picture has both languages.

## 12. Open decisions

- When to add offline support. It was built and tested in December 2026, then left out while releases are frequent, because new versions would wait until the user refreshes from a message or closes the app. Installing doesn't need it. If it returns, check every saved file against a fingerprint, never refresh without asking, and plan how to switch it off, because browsers keep the last version they saved.
- A new visual design. Options were drafted, but none has been chosen.
- Whether the Retirement screen comes back.
- A "Focus first" line naming the most useful score to improve.
- Whether the car loan preset moves to reducing balance. Review this in April 2027.

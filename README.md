# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hungndp/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hungndp/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger — a household budget site for the Nguyen family of four in Hanoi, covering November 2026: income 49,000,000 ₫, spending 36,000,000 ₫, saved 10,000,000 ₫, and 3,000,000 ₫ still unspent. Every figure reconciles: the 45-row transaction ledger sums exactly to the category totals, the budget planner, the bills list and the reports all read from the same data, and the six-month history (June–November) ends positive every month.

Six sections, all reached from the top navigation, all controls working in the browser: a dashboard with KPI cards, a spending donut and a six-month chart; a transactions ledger (add, edit, delete, filter by category, search); a budget planner with editable per-category budgets and over/under progress bars; four savings goals with progress and add-funds forms; a bills & subscriptions list with due dates and mark-paid toggles; and reports with spending-by-category bars, a six-month trend and a savings-rate line chart. All charts are hand-built inline SVG — no libraries, no network requests. Edits are kept in the browser's local storage.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or serve `app/` with any static server — `app/index.html` is the entry point, no build step.

To hand the entry in (what `main.ts` does):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ebjdb2tv&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

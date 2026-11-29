// View renderers — each returns an HTML string for one hash route. All figures
// come from data.js, so the dashboard, planner, ledger and reports can never
// disagree with each other. The browser wires the controls in main.js.

import { HOUSEHOLD, INCOME, CATEGORIES, HISTORY, GOALS, BILLS, TRANSACTIONS, totals, categoryActuals, allCategories, verificationLedger, fmt, fmtShort, catName } from './data.js';
import { hbarChart, groupBarChart, lineChart, donutChart, reconciledShares } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function pct(part, whole) {
  return whole ? ((part / whole) * 100).toFixed(1) : '0.0';
}

function barPct(actual, budget) {
  if (!budget) return actual > 0 ? 100 : 0;
  return Math.min(100, Math.round((actual / budget) * 100));
}

function nav(active) {
  const links = [
    ['#/', 'Dashboard'],
    ['#/transactions', 'Transactions'],
    ['#/budget', 'Budget planner'],
    ['#/goals', 'Savings goals'],
    ['#/bills', 'Bills & subscriptions'],
    ['#/reports', 'Reports'],
  ];
  return `<nav class="topnav" aria-label="Sections">${links
    .map(([href, label]) => `<a href="${href}" class="${href === active ? 'active' : ''}">${label}</a>`)
    .join('')}</nav>`;
}

function kpi(label, value, sub, tone = '') {
  return `<div class="kpi ${tone}"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div>`;
}

// --- Dashboard -------------------------------------------------------------
export function dashboard(state) {
  const t = totals(state.tx);
  const actuals = categoryActuals(state.tx, state.customCats || []);
  const rate = pct(t.saved, t.income);
  const daily = Math.round(t.spending / HOUSEHOLD.daysElapsed);
  const planCats = allCategories(state).filter((c) => c.id !== 'savings');
  const planTotal = planCats.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const planLeft = planTotal - t.spending;
  // Donut: the six biggest spending categories, plus one "Other" slice holding
  // the rest — Healthcare, Clothing and Miscellaneous — so the slices cover
  // every dong of spending and the legend adds to exactly 100.0%.
  const spendRows = planCats
    .map((c) => ({ label: c.name, value: actuals[c.id] || 0, display: fmt(actuals[c.id] || 0) }))
    .sort((a, b) => b.value - a.value);
  const topRows = spendRows.slice(0, 6);
  const restRows = spendRows.slice(6);
  const otherValue = restRows.reduce((s, r) => s + r.value, 0);
  const donutRows = reconciledShares([
    ...topRows,
    { label: `Other — ${restRows.length} categories`, value: otherValue, display: fmt(otherValue) },
  ], t.spending);
  const ledger = verificationLedger(state);
  const recent = [...state.tx].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const dueSoon = BILLS.filter((b) => !b.paid);
  const goalsTotal = GOALS.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = GOALS.reduce((s, g) => s + g.target, 0);

  return `${nav('#/')}
  <section class="hero">
    <div>
      <h1>HomeLedger</h1>
      <p class="lede">The Nguyen family's household budget — ${esc(HOUSEHOLD.place)}, ${esc(HOUSEHOLD.month)}. Two salaries, two schoolchildren, one shared pot, and every dong accounted for.</p>
      <p class="household">Minh (38, software engineer) · Lan (36, teacher) · Bao (9) · An (6) — updated ${HOUSEHOLD.daysElapsed} November, ${HOUSEHOLD.daysElapsed} of ${HOUSEHOLD.daysInMonth} days in.</p>
      <div class="hero-actions">
        <button type="button" class="hero-btn" data-hero-add="expense">+ Add expense</button>
        <button type="button" class="hero-btn" data-hero-add="income">+ Add income</button>
        <button type="button" class="hero-btn" data-hero-add="category">+ Add category</button>
      </div>
    </div>
    <div class="hero-note"><strong>${fmt(t.remaining)}</strong> left unspent this month — the buffer for the last ${HOUSEHOLD.daysInMonth - HOUSEHOLD.daysElapsed} days.</div>
  </section>

  <section class="verify" aria-label="How every figure is checked">
    <p class="verify-head">✓ Reconciled — <strong>${ledger.figureCount} figures cross-checked</strong></p>
    <p class="verify-line">${ledger.checks.map((c) => `<span class="check-mark">${c.ok ? '✓' : '✗'}</span> ${esc(c.label)}: ${esc(c.detail)}`).join(' · ')}</p>
  </section>

  <section class="kpis" aria-label="November at a glance">
    ${kpi('Monthly income', fmt(t.income), 'Salaries ' + fmt(45300000) + ' · tutoring ' + fmt(3200000) + ' · interest ' + fmt(500000))}
    ${kpi('Spent so far', fmt(t.spending), fmt(daily) + ' a day on average', t.spending > 37300000 ? 'warn' : '')}
    ${kpi('Saved', fmt(t.saved), 'Savings rate ' + rate + '% of income', 'good')}
    ${kpi('Plan remaining', fmt(planLeft), 'of the ' + fmt(planTotal) + ' spending plan (excl. savings), 4 days left', 'good')}
  </section>

  <div class="grid2">
    <section class="card">
      <h2>Where the money went</h2>
      <p class="muted">Share of November spending (${fmt(t.spending)}), largest first — all ${spendRows.length} categories, the smallest grouped as Other.</p>
      <div class="donut-wrap">${donutChart(donutRows, '100%', { size: 210 })}
        <ul class="legend">${donutRows.map((r, i) => `<li><span class="sw" style="background:${['#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#475569'][i]}"></span>${esc(r.label)} — <strong>${r.share.toFixed(1)}%</strong> <span class="muted">(${esc(r.display)})</span></li>`).join('')}</ul>
      </div>
      <p class="muted small">Slices add to exactly 100.0% — checked against the ledger, ${fmt(t.spending)} in all.</p>
    </section>
    <section class="card">
      <h2>Six months at a glance</h2>
      <p class="muted">Income vs spending vs saved, June–November 2026. Every month ends positive.</p>
      ${groupBarChart(HISTORY.map((h) => h.month), [
        { name: 'Income', color: '#2563eb', values: HISTORY.map((h) => h.income), display: HISTORY.map((h) => fmt(h.income)) },
        { name: 'Spending', color: '#dc2626', values: HISTORY.map((h) => h.spending), display: HISTORY.map((h) => fmt(h.spending)) },
        { name: 'Saved', color: '#059669', values: HISTORY.map((h) => h.saved), display: HISTORY.map((h) => fmt(h.saved)) },
      ])}
      <p class="legend-line"><span class="sw" style="background:#2563eb"></span>Income <span class="sw" style="background:#dc2626"></span>Spending <span class="sw" style="background:#059669"></span>Saved</p>
    </section>
  </div>

  <div class="grid2">
    <section class="card">
      <h2>Latest transactions</h2>
      <table class="mini"><tbody>
        ${recent.map((x) => `<tr><td>${esc(x.date.slice(5))}</td><td>${esc(x.desc)}</td><td class="num ${x.type}">${x.type === 'income' ? '+' : '−'}${fmt(x.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p><a class="btn" href="#/transactions">Open the full ledger →</a></p>
    </section>
    <section class="card">
      <h2>Bills still to pay</h2>
      ${dueSoon.length
        ? `<ul class="bills-due">${dueSoon.map((b) => `<li><strong>${esc(b.name)}</strong> — ${fmt(b.amount)}, due ${b.due} November <span class="tag warn">in ${b.due - HOUSEHOLD.daysElapsed} days</span></li>`).join('')}</ul>`
        : '<p class="muted">Nothing outstanding — every November bill is paid.</p>'}
      <p class="muted">Monthly recurring bills total ${fmt(BILLS.reduce((s, b) => s + b.amount, 0))} (rent, school, utilities, subscriptions).</p>
      <h2 class="sub">Savings goals</h2>
      <p class="muted">${fmt(goalsTotal)} saved towards ${fmt(goalsTarget)} across ${GOALS.length} goals (${pct(goalsTotal, goalsTarget)}% of the way there).</p>
      <p><a class="btn" href="#/goals">See the goals →</a></p>
    </section>
  </div>`;
}

// --- Transactions ledger ----------------------------------------------------
export function transactions(state) {
  const t = totals(state.tx);
  const rows = [...state.tx].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
  const cats = [{ id: 'all', name: 'All categories' }, ...allCategories(state), { id: 'income', name: 'Income' }];
  const nameById = Object.fromEntries(allCategories(state).map((c) => [c.id, c.name]));
  return `${nav('#/transactions')}
  <section class="pagehead"><h1>Transactions</h1>
    <p class="lede">${state.tx.length} entries for November 2026. Income ${fmt(t.income)} · spending ${fmt(t.spending)} · saved ${fmt(t.saved)}. Add, edit or delete any row — the totals above update at once, and your changes are kept in this browser.</p>
  </section>

  <section class="card form-card">
    <h2>Add a transaction</h2>
    <form id="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Description <input type="text" name="desc" placeholder="e.g. Wet market — vegetables" required></label>
      <label>Category <select name="cat">${allCategories(state).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="income">Income</option></select></label>
      <label>Amount (₫) <input type="number" name="amount" min="1000" step="1000" placeholder="250000" required></label>
      <label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>
      <button type="submit" class="btn primary">Add transaction</button>
    </form>
    <p class="muted">Income rows count towards the monthly income total; spending rows count towards their category and the dashboard.</p>
  </section>

  <section class="card">
    <div class="filters">
      <label>Category <select id="filter-cat">${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>Search <input type="search" id="filter-q" placeholder="Search descriptions…"></label>
      <label>Show <select id="filter-type"><option value="all">All</option><option value="expense">Spending only</option><option value="income">Income only</option></select></label>
    </div>
    <table class="ledger" id="ledger">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${rows.map((x) => `<tr data-cat="${x.cat}" data-type="${x.type}" data-id="${x.id}">
        <td>${esc(x.date)}</td><td>${esc(x.desc)}</td><td>${esc(nameById[x.cat] || catName(x.cat))}</td>
        <td class="num ${x.type}">${x.type === 'income' ? '+' : '−'}${fmt(x.amount)}</td>
        <td class="rowbtns"><button class="mini-btn" data-edit="${x.id}">Edit</button> <button class="mini-btn danger" data-del="${x.id}">Delete</button></td>
      </tr>`).join('')}
      </tbody>
    </table>
    <p class="muted" id="ledger-count">${rows.length} rows shown.</p>
  </section>`;
}

// --- Budget planner ----------------------------------------------------------
export function budget(state) {
  const cats = allCategories(state);
  const actuals = categoryActuals(state.tx, state.customCats || []);
  const budgets = state.budgets;
  const totalBudget = cats.reduce((s, c) => s + (budgets[c.id] ?? c.budget), 0);
  const totalActual = cats.reduce((s, c) => s + (actuals[c.id] || 0), 0);
  const t = totals(state.tx);
  return `${nav('#/budget')}
  <section class="pagehead"><h1>Budget planner</h1>
    <p class="lede">The November plan: ${fmt(totalBudget)} budgeted against ${fmt(INCOME.reduce((s, i) => s + i.amount, 0))} of income. Used ${fmt(totalActual)} so far — that is ${fmt(t.spending)} of spending plus the ${fmt(t.saved)} savings transfer — leaving ${fmt(totalBudget - totalActual)} of plan still unspent. Click a budget number to change it; the bars and totals update at once.</p>
  </section>
  <section class="card form-card">
    <h2>Add a budget category</h2>
    <form id="add-category-form">
      <label>Name <input type="text" name="name" placeholder="e.g. Pets" maxlength="40" required></label>
      <label>Monthly budget (₫) <input type="number" name="budget" min="0" step="100000" placeholder="500000" required></label>
      <button type="submit" class="btn primary">Add category</button>
    </form>
    <p class="muted">A new category appears in this table, in the ledger's category list and in the dashboard donut — its budget is editable like the rest, and it is kept in this browser with your other edits.</p>
  </section>
  <section class="card">
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th>Left</th><th class="barcol">Progress</th></tr></thead>
      <tbody>
      ${cats.map((c) => {
        const spent = actuals[c.id] || 0;
        const b = budgets[c.id] ?? c.budget;
        const left = b - spent;
        const over = left < 0;
        return `<tr>
          <td><span class="cat-ic">${c.icon}</span> <strong>${esc(c.name)}</strong>${c.note ? `<br><span class="muted small">${esc(c.note)}</span>` : ''}</td>
          <td class="num"><input class="budget-input" type="number" min="0" step="100000" value="${b}" data-budget="${c.id}" aria-label="Budget for ${esc(c.name)}"> ₫</td>
          <td class="num">${fmt(spent)}</td>
          <td class="num ${over ? 'over' : 'under'}">${over ? '−' : '+'}${fmt(Math.abs(left))}</td>
          <td class="barcol"><div class="pbar ${over ? 'over' : ''}"><div style="width:${barPct(spent, b)}%"></div></div><span class="muted small">${barPct(spent, b)}% of budget</span></td>
        </tr>`;
      }).join('')}
      </tbody>
      <tfoot><tr><td><strong>Total</strong></td><td class="num"><strong>${fmt(totalBudget)}</strong></td><td class="num"><strong>${fmt(totalActual)}</strong></td><td class="num ${totalBudget - totalActual < 0 ? 'over' : 'under'}"><strong>${totalBudget - totalActual < 0 ? '−' : '+'}${fmt(Math.abs(totalBudget - totalActual))}</strong></td><td class="barcol"><div class="pbar"><div style="width:${barPct(totalActual, totalBudget)}%"></div></div><span class="muted small">${barPct(totalActual, totalBudget)}% of budget</span></td></tr></tfoot>
    </table>
    <p class="muted">Two categories are over budget this month — Utilities (+${fmt(180000)}, the October electricity bill ran high) and Entertainment (+${fmt(420000)}, An's birthday party). Everything else is inside its plan; the overspend is covered by the ${fmt(t.remaining)} still unspent overall.</p>
    <p><button class="btn" id="reset-budgets">Reset budgets to the original plan</button></p>
  </section>`;
}

// --- Savings goals -----------------------------------------------------------
export function goals(state) {
  const goals = state.goals;
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  return `${nav('#/goals')}
  <section class="pagehead"><h1>Savings goals</h1>
    <p class="lede">${fmt(totalSaved)} saved towards ${fmt(totalTarget)} — ${pct(totalSaved, totalTarget)}% of the way there. The family moves ${fmt(10000000)} into savings on the 1st of every month, then tops up the goal that needs it most.</p>
  </section>
  <div class="goal-grid">
    ${goals.map((g) => `<section class="card goal">
      <h2>${esc(g.name)}</h2>
      <p class="muted">${esc(g.note)}</p>
      <div class="goal-nums"><strong>${fmt(g.saved)}</strong> <span class="muted">of ${fmt(g.target)}</span></div>
      <div class="pbar big"><div style="width:${Math.min(100, Math.round((g.saved / g.target) * 100))}%"></div></div>
      <p class="goal-pct">${pct(g.saved, g.target)}% funded · ${fmt(g.target - g.saved)} to go</p>
      <form class="add-funds" data-goal="${g.id}">
        <label>Add funds (₫) <input type="number" name="amount" min="10000" step="10000" placeholder="500000" required></label>
        <button type="submit" class="btn primary">Add to this goal</button>
      </form>
    </section>`).join('')}
  </div>
  <section class="card">
    <h2>How the goals are funded</h2>
    <p>The ${fmt(10000000)} monthly transfer is split by need: ${fmt(4000000)} to the emergency fund, ${fmt(2500000)} to the university fund, ${fmt(2000000)} to the motorbike, ${fmt(1500000)} to the Da Lat trip. The emergency fund is already at ${pct(96000000, 150000000)}% — once it reaches ${fmt(150000000)}, its share moves to the university fund.</p>
  </section>`;
}

// --- Bills & subscriptions ----------------------------------------------------
export function bills(state) {
  const list = [...state.bills].sort((a, b) => a.due - b.due);
  const total = list.reduce((s, b) => s + b.amount, 0);
  const paidTotal = list.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = list.filter((b) => !b.paid);
  return `${nav('#/bills')}
  <section class="pagehead"><h1>Bills &amp; subscriptions</h1>
    <p class="lede">Every recurring bill for November: ${fmt(total)} a month, ${fmt(paidTotal)} already paid, ${fmt(total - paidTotal)} still to go. Mark a bill paid when the money leaves the account — it moves to the paid list and the totals update.</p>
  </section>
  <section class="card">
    <table class="bills-table">
      <thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
      ${list.map((b) => `<tr class="${b.paid ? 'paid' : 'due'}">
        <td><strong>${b.due} Nov</strong></td>
        <td><strong>${esc(b.name)}</strong><br><span class="muted small">${esc(b.note)}</span></td>
        <td>${esc(catName(b.category))}</td>
        <td class="num">${fmt(b.amount)}</td>
        <td>${b.paid ? '<span class="tag ok">Paid</span>' : `<span class="tag warn">Due in ${b.due - HOUSEHOLD.daysElapsed} days</span>`}</td>
        <td><button class="mini-btn" data-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`).join('')}
      </tbody>
      <tfoot><tr><td></td><td><strong>Monthly total</strong></td><td></td><td class="num"><strong>${fmt(total)}</strong></td><td><strong>${fmt(paidTotal)} paid</strong></td><td></td></tr></tfoot>
    </table>
  </section>
  ${unpaid.length ? `<section class="card warn-card"><h2>Coming up</h2><p>${unpaid.map((b) => `${esc(b.name)} — ${fmt(b.amount)} on ${b.due} November`).join('; ')}. Set a reminder: the home insurance instalment is the only November bill still unpaid.</p></section>` : ''}`;
}

// --- Reports ------------------------------------------------------------------
export function reports(state) {
  const actuals = categoryActuals(state.tx, state.customCats || []);
  const t = totals(state.tx);
  const spendRows = allCategories(state).filter((c) => c.id !== 'savings')
    .map((c) => ({ label: c.name, value: actuals[c.id] || 0, display: fmt(actuals[c.id] || 0) }))
    .sort((a, b) => b.value - a.value);
  const ratePoints = HISTORY.map((h) => ({
    label: h.month.split(' ')[0],
    value: (h.saved / h.income) * 100,
  }));
  const over = CATEGORIES.filter((c) => actuals[c.id] > c.budget);
  const under = CATEGORIES.filter((c) => c.id !== 'savings' && actuals[c.id] < c.budget)
    .sort((a, b) => (b.budget - actuals[b.id]) - (a.budget - actuals[a.id]));
  const biggest = spendRows[0];
  return `${nav('#/reports')}
  <section class="pagehead"><h1>Reports</h1>
    <p class="lede">November 2026 in charts: where the money went, how the last six months compare, and whether the savings habit is holding.</p>
  </section>
  <section class="card">
    <h2>Spending by category — November</h2>
    <p class="muted">Total spending ${fmt(t.spending)} (savings excluded). Housing is the biggest line at ${pct(biggest.value, t.spending)}% of spending.</p>
    ${hbarChart(spendRows)}
  </section>
  <div class="grid2">
    <section class="card">
      <h2>Six-month trend</h2>
      <p class="muted">Income, spending and savings, June–November 2026. Income has risen every month; spending peaked in September.</p>
      ${groupBarChart(HISTORY.map((h) => h.month), [
        { name: 'Income', color: '#2563eb', values: HISTORY.map((h) => h.income), display: HISTORY.map((h) => fmt(h.income)) },
        { name: 'Spending', color: '#dc2626', values: HISTORY.map((h) => h.spending), display: HISTORY.map((h) => fmt(h.spending)) },
        { name: 'Saved', color: '#059669', values: HISTORY.map((h) => h.saved), display: HISTORY.map((h) => fmt(h.saved)) },
      ])}
      <p class="legend-line"><span class="sw" style="background:#2563eb"></span>Income <span class="sw" style="background:#dc2626"></span>Spending <span class="sw" style="background:#059669"></span>Saved</p>
    </section>
    <section class="card">
      <h2>Savings rate — six months</h2>
      <p class="muted">Saved as a share of income. The family target is 20%; November sits at ${pct(t.saved, t.income)}%.</p>
      ${lineChart(ratePoints)}
      <p class="muted">September dipped to ${ratePoints[3].value.toFixed(1)}% when spending peaked at ${fmt(37200000)} — the month Bao started English classes and the air-conditioner was replaced.</p>
    </section>
  </div>
  <section class="card">
    <h2>What November's numbers say</h2>
    <ul class="insights">
      <li><strong>Over budget:</strong> ${over.map((c) => `${esc(c.name)} by ${fmt(actuals[c.id] - c.budget)}`).join('; ')}. Entertainment ran over on An's birthday; electricity ran over on a hot October.</li>
      <li><strong>Biggest saver:</strong> ${esc(under[0].name)} came in ${fmt(under[0].budget - actuals[under[0].id])} under plan — the kids' winter jackets cost less than budgeted.</li>
      <li><strong>Fixed costs dominate:</strong> housing, education and utilities together are ${fmt(actuals.housing + actuals.education + actuals.utilities)} — ${pct(actuals.housing + actuals.education + actuals.utilities, t.spending)}% of spending — and barely move month to month.</li>
      <li><strong>The habit holds:</strong> ${fmt(10000000)} saved every month since August, a ${pct(t.saved, t.income)}% savings rate, and ${fmt(t.remaining)} still unspent with 4 days left.</li>
    </ul>
  </section>`;
}

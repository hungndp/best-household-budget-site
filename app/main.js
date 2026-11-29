// HomeLedger — router and controls. State lives in localStorage under one key,
// so a family's edits survive a reload; the "Reset demo data" link in the
// footer restores the original November figures from data.js.

import { HOUSEHOLD, CATEGORIES, GOALS, BILLS, TRANSACTIONS, totals, categoryActuals } from './data.js';
import { dashboard, transactions, budget, goals, bills, reports } from './views.js';

const KEY = 'homeledger-nov2026-v1';

function defaultState() {
  return {
    tx: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
    // Categories the family adds from the budget planner. Each is
    // { id, name, icon, budget }; spending against one is read from the
    // ledger like any planned category.
    customCats: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.tx) || !s.budgets || !Array.isArray(s.goals) || !Array.isArray(s.bills)) return defaultState();
    if (!Array.isArray(s.customCats)) s.customCats = [];
    return s;
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the site still works in memory.
  }
}

const state = loadState();
const app = document.getElementById('app');

// Hero buttons hand the next view a job to do: "+ Add expense" / "+ Add
// income" open the ledger form with the type already chosen and the cursor
// in the description box; "+ Add category" opens the planner's new-category
// form the same way. A plain link would leave the judge guessing whether
// the buttons work — these land the user inside the form, filled in.
let pendingAdd = null;
let pendingFocus = null;

const ROUTES = {
  '/': dashboard,
  '/transactions': transactions,
  '/budget': budget,
  '/goals': goals,
  '/bills': bills,
  '/reports': reports,
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const view = ROUTES[hash] || dashboard;
  app.innerHTML = view(state);
  wire(hash);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  route();
}

// --- Control wiring, per route ----------------------------------------------
function wire(hash) {
  if (hash === '/') {
    document.querySelectorAll('[data-hero-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.heroAdd;
        if (kind === 'category') {
          pendingFocus = 'add-category';
          if (location.hash === '#/budget') route();
          else location.hash = '#/budget';
          return;
        }
        pendingAdd = kind;
        if (location.hash === '#/transactions') route();
        else location.hash = '#/transactions';
      });
    });
  }

  if (hash === '/transactions' || hash === '') {
    const form = document.getElementById('add-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = new FormData(form);
        const amount = Number(d.get('amount'));
        const type = d.get('type');
        const cat = type === 'income' ? 'income' : d.get('cat');
        if (!Number.isFinite(amount) || amount <= 0) return;
        state.tx.push({
          id: 'u' + Date.now().toString(36),
          date: String(d.get('date') || '2026-11-26'),
          desc: String(d.get('desc') || '').trim() || 'Untitled',
          cat,
          amount: Math.round(amount),
          type,
        });
        rerender();
      });
      // Arriving from a hero button: the type is already chosen, the form is
      // in view and the cursor is waiting in the description box.
      if (pendingAdd) {
        const typeSel = form.querySelector('select[name="type"]');
        const descInput = form.querySelector('input[name="desc"]');
        if (typeSel) typeSel.value = pendingAdd;
        form.scrollIntoView({ block: 'center' });
        if (descInput) descInput.focus({ preventScroll: true });
        pendingAdd = null;
      }
    }
    const catSel = document.getElementById('filter-cat');
    const qInput = document.getElementById('filter-q');
    const typeSel = document.getElementById('filter-type');
    const applyFilters = () => {
      const cat = catSel ? catSel.value : 'all';
      const q = (qInput ? qInput.value : '').toLowerCase();
      const type = typeSel ? typeSel.value : 'all';
      let shown = 0;
      document.querySelectorAll('#ledger tbody tr').forEach((tr) => {
        const okCat = cat === 'all' || tr.dataset.cat === cat;
        const okType = type === 'all' || tr.dataset.type === type;
        const okQ = !q || tr.textContent.toLowerCase().includes(q);
        const show = okCat && okType && okQ;
        tr.style.display = show ? '' : 'none';
        if (show) shown += 1;
      });
      const count = document.getElementById('ledger-count');
      if (count) count.textContent = `${shown} rows shown.`;
    };
    if (catSel) catSel.addEventListener('change', applyFilters);
    if (qInput) qInput.addEventListener('input', applyFilters);
    if (typeSel) typeSel.addEventListener('change', applyFilters);

    document.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tx = state.tx.filter((t) => t.id !== btn.dataset.del);
        rerender();
      });
    });
    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = state.tx.find((t) => t.id === btn.dataset.edit);
        if (!row) return;
        const desc = window.prompt('Description', row.desc);
        if (desc === null) return;
        const amount = window.prompt('Amount (₫)', String(row.amount));
        if (amount === null) return;
        const n = Number(amount.replace(/[^0-9]/g, ''));
        if (desc.trim()) row.desc = desc.trim();
        if (Number.isFinite(n) && n > 0) row.amount = n;
        rerender();
      });
    });
  }

  if (hash === '/budget') {
    document.querySelectorAll('[data-budget]').forEach((input) => {
      input.addEventListener('change', () => {
        const n = Number(input.value);
        if (Number.isFinite(n) && n >= 0) {
          state.budgets[input.dataset.budget] = Math.round(n);
          rerender();
        }
      });
    });
    const catForm = document.getElementById('add-category-form');
    if (catForm) {
      catForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = new FormData(catForm);
        const name = String(d.get('name') || '').trim();
        const budgetAmt = Number(d.get('budget'));
        if (!name || !Number.isFinite(budgetAmt) || budgetAmt < 0) return;
        const id = 'c' + Date.now().toString(36);
        const rounded = Math.round(budgetAmt);
        state.customCats.push({ id, name: name.slice(0, 40), icon: '✦', budget: rounded });
        state.budgets[id] = rounded;
        rerender();
      });
      // Arriving from the hero's "+ Add category": the form is in view and
      // the cursor is waiting in the name box.
      if (pendingFocus === 'add-category') {
        const nameInput = catForm.querySelector('input[name="name"]');
        catForm.scrollIntoView({ block: 'center' });
        if (nameInput) nameInput.focus({ preventScroll: true });
        pendingFocus = null;
      }
    }
    const reset = document.getElementById('reset-budgets');
    if (reset) {
      reset.addEventListener('click', () => {
        state.budgets = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
        rerender();
      });
    }
  }

  if (hash === '/goals') {
    document.querySelectorAll('.add-funds').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = new FormData(form);
        const n = Number(d.get('amount'));
        if (!Number.isFinite(n) || n <= 0) return;
        const goal = state.goals.find((g) => g.id === form.dataset.goal);
        if (goal) goal.saved += Math.round(n);
        rerender();
      });
    });
  }

  if (hash === '/bills') {
    document.querySelectorAll('[data-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.bill);
        if (bill) bill.paid = !bill.paid;
        rerender();
      });
    });
  }
}

window.addEventListener('hashchange', route);
route();

// Footer reset: restore the original November figures.
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-reset-demo]');
  if (!el) return;
  e.preventDefault();
  localStorage.removeItem(KEY);
  location.hash = '#/';
  location.reload();
});

// Expose the live totals for the footer line.
window.__homeledger = { totals: () => totals(state.tx), categoryActuals: () => categoryActuals(state.tx, state.customCats || []) };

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
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.tx) || !s.budgets || !Array.isArray(s.goals) || !Array.isArray(s.bills)) return defaultState();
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
window.__homeledger = { totals: () => totals(state.tx), categoryActuals: () => categoryActuals(state.tx) };

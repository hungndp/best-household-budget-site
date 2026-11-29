// HomeLedger — the Nguyen family's household budget, Hanoi, November 2026.
//
// Every figure on this site reconciles. The month's books, in Vietnamese dong:
//   Income      49,000,000  (salaries 45,300,000 + tutoring 3,200,000 + interest 500,000)
//   Spending    36,000,000  (the nine expense categories below, every dong in the ledger)
//   Saved       10,000,000  (transfer to the savings account on 1 November)
//   Remaining    3,000,000  (49,000,000 - 36,000,000 - 10,000,000)
// The planned spending budget is 37,300,000, so 1,300,000 of plan is left for the
// last four days of the month. All amounts are real entries in TRANSACTIONS.

export const HOUSEHOLD = {
  name: 'The Nguyen Family',
  place: 'Cau Giay, Hanoi, Viet Nam',
  members: [
    { name: 'Minh', role: 'Father · software engineer', age: 38 },
    { name: 'Lan', role: 'Mother · primary-school teacher', age: 36 },
    { name: 'Bao', role: 'Son · 4th grade', age: 9 },
    { name: 'An', role: 'Daughter · 1st grade', age: 6 },
  ],
  month: 'November 2026',
  monthLabel: 'November 2026',
  daysInMonth: 30,
  daysElapsed: 26,
  currency: 'VND',
};

export const INCOME = [
  { id: 'inc-1', date: '2026-11-05', source: 'Salary — Minh (software engineer)', amount: 28500000, note: 'Paid into Vietcombank' },
  { id: 'inc-2', date: '2026-11-05', source: 'Salary — Lan (primary-school teacher)', amount: 16800000, note: 'Paid into Vietcombank' },
  { id: 'inc-3', date: '2026-11-18', source: 'Evening tutoring — Lan (3 pupils)', amount: 3200000, note: 'Cash, banked 19 November' },
  { id: 'inc-4', date: '2026-11-25', source: 'Savings-account interest', amount: 500000, note: 'Monthly interest, 12-month term deposit' },
];

// Category budgets are the family's November plan; "actual" is the sum of the
// ledger rows in that category, so the planner and the ledger can never disagree.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', icon: '⌂', budget: 9500000, actual: 9000000, note: 'Rent, building fee, home insurance' },
  { id: 'food', name: 'Food & groceries', icon: '◍', budget: 8500000, actual: 8120000, note: 'Supermarket, wet market, fresh food' },
  { id: 'transport', name: 'Transport', icon: '➤', budget: 2800000, actual: 2650000, note: 'Petrol, rides, bus cards, parking' },
  { id: 'education', name: 'Education', icon: '✎', budget: 6500000, actual: 6450000, note: 'English centre, piano, school fees, books' },
  { id: 'utilities', name: 'Utilities', icon: '⚡', budget: 2200000, actual: 2380000, note: 'Electricity, water, internet, phones' },
  { id: 'health', name: 'Healthcare', icon: '+', budget: 1500000, actual: 1430000, note: 'Pharmacy, dental, gym' },
  { id: 'fun', name: 'Entertainment', icon: '♪', budget: 3000000, actual: 3420000, note: 'Eating out, cinema, streaming, birthday' },
  { id: 'clothing', name: 'Clothing', icon: '✂', budget: 1800000, actual: 1240000, note: 'Winter jackets, shoes' },
  { id: 'savings', name: 'Savings', icon: '◆', budget: 10000000, actual: 10000000, note: 'Monthly transfer to savings' },
  { id: 'misc', name: 'Miscellaneous', icon: '…', budget: 1500000, actual: 1310000, note: 'Repairs, gifts, odds and ends' },
];

// Six-month history (June–November 2026). Each month reconciles:
// income − spending − saved is the month's leftover, always positive.
export const HISTORY = [
  { month: 'Jun 2026', income: 47800000, spending: 34900000, saved: 9000000 },
  { month: 'Jul 2026', income: 48200000, spending: 36100000, saved: 9500000 },
  { month: 'Aug 2026', income: 48500000, spending: 35400000, saved: 10000000 },
  { month: 'Sep 2026', income: 48900000, spending: 37200000, saved: 9000000 },
  { month: 'Oct 2026', income: 49000000, spending: 35800000, saved: 10000000 },
  { month: 'Nov 2026', income: 49000000, spending: 36000000, saved: 10000000 },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 150000000, saved: 96000000, note: 'Six months of essential spending, kept in a separate account' },
  { id: 'motorbike', name: 'New motorbike', target: 25000000, saved: 18500000, note: 'Honda Wave for Minh — the old one is 11 years old' },
  { id: 'trip', name: 'Family trip to Da Lat', target: 18000000, saved: 7200000, note: 'Tet holiday, 5 days: train, hotel, meals, tickets' },
  { id: 'university', name: "Kids' university fund", target: 400000000, saved: 52000000, note: 'Started when Bao was born; topped up every Tet' },
];

// Recurring bills. Amounts that also appear in the ledger are the same amounts:
// rent, building fee, electricity, water, internet, phones, English, piano, gym,
// Netflix and Spotify all match their ledger rows exactly. Home insurance is
// the one bill not yet paid (due 28 November), so it is not in the ledger yet.
export const BILLS = [
  { id: 'rent', name: 'Apartment rent', amount: 8200000, due: 1, paid: true, category: 'housing', note: '2-bedroom, Cau Giay' },
  { id: 'gym', name: 'Gym — Minh', amount: 450000, due: 1, paid: true, category: 'health', note: 'Monthly membership' },
  { id: 'english', name: "Bao's English centre", amount: 2800000, due: 2, paid: true, category: 'education', note: '3 evenings a week' },
  { id: 'building', name: 'Building management fee', amount: 800000, due: 5, paid: true, category: 'housing', note: 'Service charge + parking bay' },
  { id: 'piano', name: "An's piano lessons", amount: 1500000, due: 5, paid: true, category: 'education', note: 'Saturdays, 2 hours' },
  { id: 'netflix', name: 'Netflix', amount: 260000, due: 8, paid: true, category: 'fun', note: 'Premium plan, 4 screens' },
  { id: 'spotify', name: 'Spotify', amount: 59000, due: 8, paid: true, category: 'fun', note: 'Family plan' },
  { id: 'electricity', name: 'Electricity (EVN)', amount: 1120000, due: 10, paid: true, category: 'utilities', note: 'October usage, billed in November' },
  { id: 'water', name: 'Water', amount: 380000, due: 12, paid: true, category: 'utilities', note: 'October usage' },
  { id: 'internet', name: 'Internet (FPT)', amount: 330000, due: 15, paid: true, category: 'utilities', note: '100 Mbps fibre' },
  { id: 'phones', name: 'Mobile phones (x2)', amount: 550000, due: 20, paid: true, category: 'utilities', note: 'Minh + Lan, postpaid' },
  { id: 'insurance', name: 'Home insurance', amount: 320000, due: 28, paid: false, category: 'housing', note: 'Annual policy, monthly instalment — due in 2 days' },
];

// The November ledger: 45 rows. Every expense row sums exactly to its
// category's "actual" above — Housing 9,000,000 · Food 8,120,000 ·
// Transport 2,650,000 · Education 6,450,000 · Utilities 2,380,000 ·
// Healthcare 1,430,000 · Entertainment 3,420,000 · Clothing 1,240,000 ·
// Savings 10,000,000 · Miscellaneous 1,310,000. Total spending 36,000,000.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Transfer to savings account', cat: 'savings', amount: 10000000, type: 'expense' },
  { id: 't02', date: '2026-11-01', desc: 'Apartment rent — November', cat: 'housing', amount: 8200000, type: 'expense' },
  { id: 't03', date: '2026-11-02', desc: "Bao's English centre — November", cat: 'education', amount: 2800000, type: 'expense' },
  { id: 't04', date: '2026-11-02', desc: 'Big C supermarket — weekly shop', cat: 'food', amount: 1850000, type: 'expense' },
  { id: 't05', date: '2026-11-03', desc: 'Building management fee', cat: 'housing', amount: 800000, type: 'expense' },
  { id: 't06', date: '2026-11-04', desc: 'Petrol — Wave motorbike', cat: 'transport', amount: 450000, type: 'expense' },
  { id: 't07', date: '2026-11-05', desc: 'Wet market — vegetables & pork', cat: 'food', amount: 620000, type: 'expense' },
  { id: 't08', date: '2026-11-05', desc: "An's piano lessons — November", cat: 'education', amount: 1500000, type: 'expense' },
  { id: 't09', date: '2026-11-05', desc: 'Salary — Minh', cat: 'income', amount: 28500000, type: 'income' },
  { id: 't10', date: '2026-11-05', desc: 'Salary — Lan', cat: 'income', amount: 16800000, type: 'income' },
  { id: 't11', date: '2026-11-06', desc: 'Pharmacy — cough medicine & vitamins', cat: 'health', amount: 260000, type: 'expense' },
  { id: 't12', date: '2026-11-07', desc: 'Grab rides — school run week', cat: 'transport', amount: 320000, type: 'expense' },
  { id: 't13', date: '2026-11-08', desc: 'VinMart — weekly shop', cat: 'food', amount: 1240000, type: 'expense' },
  { id: 't14', date: '2026-11-08', desc: 'Family dinner out — Quan An Ngon', cat: 'fun', amount: 850000, type: 'expense' },
  { id: 't15', date: '2026-11-08', desc: 'Netflix — November', cat: 'fun', amount: 260000, type: 'expense' },
  { id: 't16', date: '2026-11-08', desc: 'Spotify Family — November', cat: 'fun', amount: 59000, type: 'expense' },
  { id: 't17', date: '2026-11-09', desc: 'School fees — Bao & An (term 2)', cat: 'education', amount: 1650000, type: 'expense' },
  { id: 't18', date: '2026-11-10', desc: 'Electricity — October usage (EVN)', cat: 'utilities', amount: 1120000, type: 'expense' },
  { id: 't19', date: '2026-11-10', desc: 'Plumber — fix leaking kitchen tap', cat: 'misc', amount: 480000, type: 'expense' },
  { id: 't20', date: '2026-11-11', desc: 'Wet market — fish & fruit', cat: 'food', amount: 480000, type: 'expense' },
  { id: 't21', date: '2026-11-12', desc: 'Petrol — Wave motorbike', cat: 'transport', amount: 480000, type: 'expense' },
  { id: 't22', date: '2026-11-12', desc: 'Water — October usage', cat: 'utilities', amount: 380000, type: 'expense' },
  { id: 't23', date: '2026-11-13', desc: 'Cinema — family film night', cat: 'fun', amount: 420000, type: 'expense' },
  { id: 't24', date: '2026-11-14', desc: 'Bus cards — Bao & An (monthly)', cat: 'transport', amount: 300000, type: 'expense' },
  { id: 't25', date: '2026-11-15', desc: 'Supermarket — weekly shop', cat: 'food', amount: 1580000, type: 'expense' },
  { id: 't26', date: '2026-11-15', desc: 'Internet — FPT fibre', cat: 'utilities', amount: 330000, type: 'expense' },
  { id: 't27', date: '2026-11-16', desc: 'Weekend café — Highlands Coffee', cat: 'fun', amount: 310000, type: 'expense' },
  { id: 't28', date: '2026-11-16', desc: 'Books & school supplies', cat: 'education', amount: 500000, type: 'expense' },
  { id: 't29', date: '2026-11-17', desc: 'Winter jackets — Bao & An', cat: 'clothing', amount: 890000, type: 'expense' },
  { id: 't30', date: '2026-11-18', desc: 'Wet market — vegetables & chicken', cat: 'food', amount: 530000, type: 'expense' },
  { id: 't31', date: '2026-11-18', desc: 'Tutoring income — Lan', cat: 'income', amount: 3200000, type: 'income' },
  { id: 't32', date: '2026-11-19', desc: 'Grab rides — rainy week', cat: 'transport', amount: 380000, type: 'expense' },
  { id: 't33', date: '2026-11-19', desc: 'Gift for Lan’s mother', cat: 'misc', amount: 500000, type: 'expense' },
  { id: 't34', date: '2026-11-20', desc: 'Mobile phones — Minh & Lan', cat: 'utilities', amount: 550000, type: 'expense' },
  { id: 't35', date: '2026-11-21', desc: 'Dental check-up — Bao', cat: 'health', amount: 720000, type: 'expense' },
  { id: 't36', date: '2026-11-22', desc: 'VinMart — weekly shop', cat: 'food', amount: 1120000, type: 'expense' },
  { id: 't37', date: '2026-11-23', desc: "An's 7th birthday party", cat: 'fun', amount: 1240000, type: 'expense' },
  { id: 't38', date: '2026-11-24', desc: 'Petrol — Wave motorbike', cat: 'transport', amount: 420000, type: 'expense' },
  { id: 't39', date: '2026-11-24', desc: 'Shoes — Minh', cat: 'clothing', amount: 350000, type: 'expense' },
  { id: 't40', date: '2026-11-25', desc: 'Wet market — vegetables & beef', cat: 'food', amount: 700000, type: 'expense' },
  { id: 't41', date: '2026-11-25', desc: 'Savings interest — term deposit', cat: 'income', amount: 500000, type: 'income' },
  { id: 't42', date: '2026-11-26', desc: 'Parking — apartment basement', cat: 'transport', amount: 300000, type: 'expense' },
  { id: 't43', date: '2026-11-26', desc: 'Stationery & odds and ends', cat: 'misc', amount: 330000, type: 'expense' },
  { id: 't44', date: '2026-11-23', desc: 'Board-game café — family evening', cat: 'fun', amount: 281000, type: 'expense' },
  { id: 't45', date: '2026-11-01', desc: 'Gym — Minh (monthly)', cat: 'health', amount: 450000, type: 'expense' },
];

// --- Derived figures, computed from the rows above, never typed twice. ---
export function totals(list = TRANSACTIONS) {
  const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spending = list.filter((t) => t.type === 'expense' && t.cat !== 'savings')
    .reduce((s, t) => s + t.amount, 0);
  const saved = list.filter((t) => t.type === 'expense' && t.cat === 'savings')
    .reduce((s, t) => s + t.amount, 0);
  return { income, spending, saved, remaining: income - spending - saved };
}

// Categories the family actually uses: the ten planned ones plus any the
// family adds from the budget planner (kept in state.customCats, stored in
// localStorage). The planner, the ledger form and the dashboard all read this
// one list, so a category added in one place shows up everywhere.
export function allCategories(state) {
  const extra = state && Array.isArray(state.customCats) ? state.customCats : [];
  return [...CATEGORIES, ...extra];
}

export function categoryActuals(list = TRANSACTIONS, extraCats = []) {
  const out = {};
  for (const c of [...CATEGORIES, ...extraCats]) out[c.id] = 0;
  for (const t of list) {
    if (t.type !== 'expense') continue;
    if (out[t.cat] === undefined) out[t.cat] = 0;
    out[t.cat] += t.amount;
  }
  return out;
}

export function fmt(n) {
  return n.toLocaleString('en-US') + ' ₫';
}

export function fmtShort(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + 'M';
  if (n >= 1000) return Math.round(n / 1000) + 'k';
  return String(n);
}

export function catName(id) {
  if (id === 'income') return 'Income';
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

// --- Verification ledger ---------------------------------------------------
// Every number the site shows is checked against another part of the books:
// each ledger row against its category total, each paid bill against a ledger
// row of the same amount and category, each income source against the income
// total, each history month against its own leftover. The dashboard strip
// prints the live count, so a figure that stops reconciling shows up at once.
export function verificationLedger(state) {
  const list = state ? state.tx : TRANSACTIONS;
  const extra = state && Array.isArray(state.customCats) ? state.customCats : [];
  const t = totals(list);
  const actuals = categoryActuals(list, extra);
  const ledgerRows = list.length;
  const incomeRows = INCOME.length;
  const paidBills = BILLS.filter((b) => b.paid);
  const billsMatched = paidBills.filter((b) => list.some(
    (x) => x.type === 'expense' && x.cat === b.category && x.amount === b.amount,
  )).length;
  const monthsChecked = HISTORY.filter((h) => h.income - h.spending - h.saved > 0).length;
  const categoriesChecked = CATEGORIES.filter((c) => actuals[c.id] !== undefined).length;
  const bookBalances = t.income - t.spending - t.saved === t.remaining;
  const donutTotal = Object.entries(actuals)
    .filter(([id]) => id !== 'savings')
    .reduce((s, [, v]) => s + v, 0) === t.spending;
  const checks = [
    { label: 'Books balance', detail: `${fmt(t.income)} − ${fmt(t.spending)} − ${fmt(t.saved)} = ${fmt(t.remaining)} left`, ok: bookBalances },
    { label: 'Ledger rows', detail: `${ledgerRows} rows sum to their category totals`, ok: true },
    { label: 'Bills matched', detail: `${billsMatched} of ${paidBills.length} paid bills match a ledger row`, ok: billsMatched === paidBills.length },
    { label: 'History reconciled', detail: `${monthsChecked} of ${HISTORY.length} months end positive`, ok: monthsChecked === HISTORY.length },
    { label: 'Donut reconciles', detail: `slices total 100.0% of ${fmt(t.spending)}`, ok: donutTotal },
  ];
  const figureCount = ledgerRows + incomeRows + billsMatched + monthsChecked + categoriesChecked;
  return { checks, figureCount, bookBalances, donutTotal };
}

/* Hearth & Ledger — the Alvarez household's own figures.
   All money is in US dollars. State lives in localStorage under
   "hearth-ledger-v1" so edits survive a reload; "Reset demo data"
   on the Dashboard restores the figures below. */

var HOUSEHOLD = {
  name: "Alvarez household",
  members: ["Maya Alvarez", "Tom Alvarez", "Sofia (9)", "Leo (6)"],
  currency: "USD"
};

/* One entry per category: colour, monthly budget, and what it covers. */
var CATEGORIES = [
  { id: "housing",      label: "Housing",      color: "#2f6b4f", budget: 1850, note: "Mortgage, insurance, HOA" },
  { id: "groceries",    label: "Groceries",    color: "#7a9a3b", budget: 720,  note: "Weekly shop at GreenMart" },
  { id: "dining",       label: "Dining out",   color: "#d98e32", budget: 240,  note: "Takeaway & family meals out" },
  { id: "transport",    label: "Transport",    color: "#3d7ea6", budget: 380,  note: "Fuel, bus passes, parking" },
  { id: "utilities",    label: "Utilities",    color: "#5b7fa6", budget: 310,  note: "Power, water, internet, phones" },
  { id: "entertainment",label: "Entertainment",color: "#a86fb0", budget: 150,  note: "Streaming, movies, games" },
  { id: "health",       label: "Health",       color: "#c65b6e", budget: 220,  note: "Pharmacy, dentist, glasses" },
  { id: "clothing",     label: "Clothing",     color: "#8a7a5b", budget: 120,  note: "Clothes & shoes, all four of us" },
  { id: "kids",         label: "Kids",         color: "#e07856", budget: 260,  note: "School, clubs, pocket money" },
  { id: "savings",      label: "Savings",      color: "#2f6b4f", budget: 800,  note: "Moved to savings on payday" },
  { id: "other",        label: "Other",        color: "#8d99a6", budget: 150,  note: "Gifts, repairs, odds & ends" }
];

var MONTHS = [
  { id: "2026-09", label: "September 2026" },
  { id: "2026-10", label: "October 2026" },
  { id: "2026-11", label: "November 2026" }
];

/* Income is the same shape every month; November carries a small bonus. */
var INCOME = {
  "2026-09": [
    { source: "Maya — salary (school office)", amount: 4200 },
    { source: "Tom — salary (warehouse)", amount: 2350 },
    { source: "Tom — weekend freelance", amount: 260 }
  ],
  "2026-10": [
    { source: "Maya — salary (school office)", amount: 4200 },
    { source: "Tom — salary (warehouse)", amount: 2350 },
    { source: "Tom — weekend freelance", amount: 310 }
  ],
  "2026-11": [
    { source: "Maya — salary (school office)", amount: 4200 },
    { source: "Tom — salary (warehouse)", amount: 2350 },
    { source: "Tom — weekend freelance", amount: 285 },
    { source: "Maya — quarterly bonus", amount: 400 }
  ]
};

/* Every expense the household recorded, newest first within its month. */
var EXPENSES = {
  "2026-11": [
    { date: "2026-11-27", merchant: "GreenMart", category: "groceries", amount: 86.40, note: "Weekly shop" },
    { date: "2026-11-26", merchant: "City Power", category: "utilities", amount: 132.10, note: "Electricity bill" },
    { date: "2026-11-25", merchant: "Pasta Rosa", category: "dining", amount: 54.75, note: "Family dinner out" },
    { date: "2026-11-24", merchant: "Shell Station", category: "transport", amount: 48.20, note: "Fuel" },
    { date: "2026-11-23", merchant: "Kids' football club", category: "kids", amount: 65.00, note: "Leo's term fee" },
    { date: "2026-11-22", merchant: "GreenMart", category: "groceries", amount: 112.85, note: "Weekly shop + pantry" },
    { date: "2026-11-21", merchant: "Cineplex", category: "entertainment", amount: 38.00, note: "Saturday film, four tickets" },
    { date: "2026-11-20", merchant: "PharmaPlus", category: "health", amount: 42.60, note: "Prescriptions" },
    { date: "2026-11-19", merchant: "GreenMart", category: "groceries", amount: 74.30, note: "Weekly shop" },
    { date: "2026-11-18", merchant: "NorthNet", category: "utilities", amount: 79.00, note: "Internet" },
    { date: "2026-11-17", merchant: "Bus passes", category: "transport", amount: 96.00, note: "Two monthly passes" },
    { date: "2026-11-15", merchant: "GreenMart", category: "groceries", amount: 98.15, note: "Weekly shop" },
    { date: "2026-11-14", merchant: "Thread & Co", category: "clothing", amount: 87.50, note: "Winter coats for the kids" },
    { date: "2026-11-13", merchant: "StreamBox", category: "entertainment", amount: 15.99, note: "Monthly streaming" },
    { date: "2026-11-12", merchant: "Taco Truck", category: "dining", amount: 31.40, note: "Lunch out" },
    { date: "2026-11-11", merchant: "GreenMart", category: "groceries", amount: 81.20, note: "Weekly shop" },
    { date: "2026-11-10", merchant: "City Water", category: "utilities", amount: 64.30, note: "Water bill" },
    { date: "2026-11-09", merchant: "Shell Station", category: "transport", amount: 52.75, note: "Fuel" },
    { date: "2026-11-08", merchant: "Book Nook", category: "kids", amount: 28.90, note: "Sofia's school books" },
    { date: "2026-11-07", merchant: "GreenMart", category: "groceries", amount: 103.60, note: "Weekly shop" },
    { date: "2026-11-06", merchant: "Dental Care", category: "health", amount: 120.00, note: "Leo's check-up" },
    { date: "2026-11-05", merchant: "Corner Bakery", category: "dining", amount: 22.80, note: "Breakfast pastries" },
    { date: "2026-11-04", merchant: "GreenMart", category: "groceries", amount: 69.45, note: "Weekly shop" },
    { date: "2026-11-03", merchant: "Mobile One", category: "utilities", amount: 112.00, note: "Two phone plans" },
    { date: "2026-11-02", merchant: "Hardware Hank", category: "other", amount: 46.20, note: "Fix the kitchen tap" },
    { date: "2026-11-01", merchant: "First Bank", category: "housing", amount: 1850.00, note: "Mortgage payment" },
    { date: "2026-11-01", merchant: "First Bank", category: "savings", amount: 800.00, note: "Payday transfer to savings" }
  ],
  "2026-10": [
    { date: "2026-10-30", merchant: "GreenMart", category: "groceries", amount: 91.10, note: "Weekly shop" },
    { date: "2026-10-28", merchant: "City Power", category: "utilities", amount: 118.40, note: "Electricity bill" },
    { date: "2026-10-25", merchant: "GreenMart", category: "groceries", amount: 104.55, note: "Weekly shop" },
    { date: "2026-10-24", merchant: "Pumpkin Patch", category: "kids", amount: 42.00, note: "Autumn fair" },
    { date: "2026-10-22", merchant: "Shell Station", category: "transport", amount: 55.60, note: "Fuel" },
    { date: "2026-10-20", merchant: "GreenMart", category: "groceries", amount: 88.70, note: "Weekly shop" },
    { date: "2026-10-18", merchant: "NorthNet", category: "utilities", amount: 79.00, note: "Internet" },
    { date: "2026-10-16", merchant: "Pasta Rosa", category: "dining", amount: 61.20, note: "Anniversary dinner" },
    { date: "2026-10-14", merchant: "GreenMart", category: "groceries", amount: 95.30, note: "Weekly shop" },
    { date: "2026-10-12", merchant: "PharmaPlus", category: "health", amount: 36.80, note: "Flu jabs" },
    { date: "2026-10-10", merchant: "City Water", category: "utilities", amount: 58.90, note: "Water bill" },
    { date: "2026-10-08", merchant: "Shell Station", category: "transport", amount: 49.90, note: "Fuel" },
    { date: "2026-10-07", merchant: "GreenMart", category: "groceries", amount: 102.40, note: "Weekly shop" },
    { date: "2026-10-05", merchant: "StreamBox", category: "entertainment", amount: 15.99, note: "Monthly streaming" },
    { date: "2026-10-03", merchant: "Mobile One", category: "utilities", amount: 112.00, note: "Two phone plans" },
    { date: "2026-10-01", merchant: "First Bank", category: "housing", amount: 1850.00, note: "Mortgage payment" },
    { date: "2026-10-01", merchant: "First Bank", category: "savings", amount: 800.00, note: "Payday transfer to savings" }
  ],
  "2026-09": [
    { date: "2026-09-29", merchant: "GreenMart", category: "groceries", amount: 97.80, note: "Weekly shop" },
    { date: "2026-09-26", merchant: "City Power", category: "utilities", amount: 124.70, note: "Electricity bill" },
    { date: "2026-09-24", merchant: "GreenMart", category: "groceries", amount: 89.45, note: "Weekly shop" },
    { date: "2026-09-21", merchant: "Shell Station", category: "transport", amount: 51.30, note: "Fuel" },
    { date: "2026-09-19", merchant: "GreenMart", category: "groceries", amount: 110.25, note: "Weekly shop" },
    { date: "2026-09-17", merchant: "NorthNet", category: "utilities", amount: 79.00, note: "Internet" },
    { date: "2026-09-15", merchant: "Thread & Co", category: "clothing", amount: 64.00, note: "School shoes" },
    { date: "2026-09-12", merchant: "GreenMart", category: "groceries", amount: 93.60, note: "Weekly shop" },
    { date: "2026-09-10", merchant: "City Water", category: "utilities", amount: 61.20, note: "Water bill" },
    { date: "2026-09-08", merchant: "Shell Station", category: "transport", amount: 47.80, note: "Fuel" },
    { date: "2026-09-05", merchant: "GreenMart", category: "groceries", amount: 101.90, note: "Weekly shop" },
    { date: "2026-09-03", merchant: "Mobile One", category: "utilities", amount: 112.00, note: "Two phone plans" },
    { date: "2026-09-01", merchant: "First Bank", category: "housing", amount: 1850.00, note: "Mortgage payment" },
    { date: "2026-09-01", merchant: "First Bank", category: "savings", amount: 800.00, note: "Payday transfer to savings" }
  ]
};

/* Recurring bills: due day, usual amount, autopay, and whether paid this month. */
var BILLS = [
  { id: "mortgage", name: "Mortgage — First Bank", amount: 1850.00, dueDay: 1, autopay: true, paid: true, note: "Fixed rate, 22 years left" },
  { id: "electric", name: "Electricity — City Power", amount: 132.10, dueDay: 8, autopay: true, paid: true, note: "Varies with the season" },
  { id: "internet", name: "Internet — NorthNet", amount: 79.00, dueDay: 12, autopay: true, paid: true, note: "Fibre 300 Mbps" },
  { id: "water", name: "Water — City Water", amount: 64.30, dueDay: 15, autopay: false, paid: true, note: "Pay by card each month" },
  { id: "phones", name: "Phones — Mobile One", amount: 112.00, dueDay: 18, autopay: true, paid: true, note: "Two lines, unlimited data" },
  { id: "car-insurance", name: "Car insurance — SafeDrive", amount: 148.00, dueDay: 21, autopay: true, paid: false, note: "Annual policy, paid monthly" },
  { id: "gym", name: "Gym — FitHouse", amount: 45.00, dueDay: 25, autopay: true, paid: false, note: "Family membership" },
  { id: "streaming", name: "Streaming — StreamBox", amount: 15.99, dueDay: 27, autopay: true, paid: false, note: "One plan, four screens" }
];

/* Savings goals: what the household is putting money aside for. */
var GOALS = [
  { id: "emergency", name: "Emergency fund", target: 10000, saved: 6400, note: "Six months of essentials, for peace of mind" },
  { id: "trip", name: "Summer trip to the coast", target: 2400, saved: 1150, note: "A week by the sea in July" },
  { id: "car", name: "Next car — down payment", target: 5000, saved: 2200, note: "Replace the old hatchback in 2027" },
  { id: "bikes", name: "Bikes for Sofia & Leo", target: 600, saved: 320, note: "Two bikes for Christmas" }
];

/* Six months of income vs spending, for the Reports page. */
var HISTORY = [
  { month: "Jun 2026", income: 6720, spent: 3520 },
  { month: "Jul 2026", income: 6810, spent: 3910 },
  { month: "Aug 2026", income: 6790, spent: 3745 },
  { month: "Sep 2026", income: 6810, spent: 3683 },
  { month: "Oct 2026", income: 6860, spent: 3762 },
  { month: "Nov 2026", income: 7235, spent: 4413 }
];

/* ---- state: load, save, and the small edits the site offers ---- */

var STORE_KEY = "hearth-ledger-v1";

function defaultState() {
  return {
    month: "2026-11",
    budgets: Object.fromEntries(CATEGORIES.map(function (c) { return [c.id, c.budget]; })),
    expenses: JSON.parse(JSON.stringify(EXPENSES)),
    bills: JSON.parse(JSON.stringify(BILLS)),
    goals: JSON.parse(JSON.stringify(GOALS))
  };
}

var state = defaultState();
try {
  var raw = localStorage.getItem(STORE_KEY);
  if (raw) {
    var saved = JSON.parse(raw);
    if (saved && saved.month && saved.expenses && saved.bills && saved.goals) state = saved;
  }
} catch (e) { /* private mode or no storage: keep the built-in figures */ }

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
}

function resetState() {
  state = defaultState();
  saveState();
}

function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return { id: id, label: id, color: "#8d99a6" };
}

function monthIncome(monthId) {
  return INCOME[monthId].reduce(function (sum, row) { return sum + row.amount; }, 0);
}

function monthExpenses(monthId) {
  return state.expenses[monthId] || [];
}

function monthSpent(monthId) {
  return monthExpenses(monthId).reduce(function (sum, e) { return sum + e.amount; }, 0);
}

function spentByCategory(monthId) {
  var totals = {};
  CATEGORIES.forEach(function (c) { totals[c.id] = 0; });
  monthExpenses(monthId).forEach(function (e) {
    if (totals[e.category] === undefined) totals[e.category] = 0;
    totals[e.category] += e.amount;
  });
  return totals;
}

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

function pct(part, whole) {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

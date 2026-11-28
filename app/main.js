/* Hearth & Ledger — routing and pages. One hash route per page:
   #/ dashboard, #/budget expenses, #/bills, #/goals, #/reports.
   Every page is rendered from the household's data in data.js, and
   every control on it changes that data and re-renders. */

var view = document.getElementById("view");
var monthSelect = document.getElementById("month-select");

MONTHS.forEach(function (m) {
  var opt = document.createElement("option");
  opt.value = m.id;
  opt.textContent = m.label;
  monthSelect.appendChild(opt);
});
monthSelect.value = state.month;
monthSelect.addEventListener("change", function () {
  state.month = monthSelect.value;
  saveState();
  render();
});

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

/* "2026-11-27" -> "Nov 27": shorter for the phone-width tables. */
var MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function shortDate(iso) {
  var parts = iso.split("-");
  return MONTH_SHORT[Number(parts[1]) - 1] + " " + Number(parts[2]);
}

function monthLabel() {
  var found = MONTHS.filter(function (m) { return m.id === state.month; })[0];
  return found ? found.label : state.month;
}

function navActive(route) {
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("data-nav") === route);
  });
}

function rerender() { render(); }

/* ---------------- Dashboard ---------------- */

function renderDashboard() {
  var income = monthIncome(state.month);
  var spent = monthSpent(state.month);
  var left = income - spent;
  var byCat = spentByCategory(state.month);
  var slices = CATEGORIES.map(function (c) {
    return { label: c.label, value: byCat[c.id] || 0, color: c.color };
  }).filter(function (s) { return s.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });

  var unpaid = state.bills.filter(function (b) { return !b.paid; });
  var dueSoon = unpaid.slice(0, 3);
  var recent = monthExpenses(state.month).slice(0, 5);
  var topGoals = state.goals.slice(0, 2);
  var savingsRate = pct(income - spent, income);

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>' + esc(monthLabel()) + ' at a glance</h1>' +
      '<p>Income, spending and what is left — for the whole household, in one place.</p>' +
    '</section>' +

    '<section class="cards" aria-label="Month summary">' +
      '<div class="card stat"><span class="stat-label">Money in</span><strong>' + money(income) + '</strong><span class="stat-note">' + INCOME[state.month].length + ' income sources</span></div>' +
      '<div class="card stat"><span class="stat-label">Money out</span><strong>' + money(spent) + '</strong><span class="stat-note">' + monthExpenses(state.month).length + ' expenses recorded</span></div>' +
      '<div class="card stat"><span class="stat-label">Left over</span><strong class="' + (left >= 0 ? "good" : "bad") + '">' + money(left) + '</strong><span class="stat-note">' + savingsRate + '% of income kept</span></div>' +
      '<div class="card stat"><span class="stat-label">Bills still to pay</span><strong>' + unpaid.length + ' of ' + state.bills.length + '</strong><span class="stat-note">' + money(unpaid.reduce(function (s, b) { return s + b.amount; }, 0)) + ' due this month</span></div>' +
    '</section>' +

    '<section class="grid-2">' +
      '<div class="card">' +
        '<h2>Where the money went</h2>' +
        '<canvas id="donut" aria-label="Donut chart of spending by category"></canvas>' +
        '<p class="hint">Housing is the biggest slice, as it should be — groceries come next. <a href="#/budget">See the full budget →</a></p>' +
      '</div>' +
      '<div class="card">' +
        '<h2>Bills coming up</h2>' +
        (dueSoon.length ? '<ul class="plain-list">' + dueSoon.map(function (b) {
          return '<li><span><strong>' + esc(b.name) + '</strong><br><span class="muted">Due on the ' + b.dueDay + 'th</span></span><strong>' + money(b.amount) + '</strong></li>';
        }).join("") + '</ul>' : '<p>All bills are paid for this month. Nice work.</p>') +
        '<p><a class="btn" href="#/bills">All bills →</a></p>' +
        '<h2 class="subhead">Savings goals</h2>' +
        topGoals.map(function (g) {
          return '<p class="goal-line"><span>' + esc(g.name) + '</span><strong>' + money0(g.saved) + ' / ' + money0(g.target) + '</strong></p>' +
            '<div class="meter"><span style="width:' + pct(g.saved, g.target) + '%"></span></div>';
        }).join("") +
        '<p><a class="btn" href="#/goals">All goals →</a></p>' +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<h2>Latest expenses</h2>' +
      '<table class="table"><thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      recent.map(function (e) {
        return '<tr><td>' + esc(e.date) + '</td><td>' + esc(e.merchant) + '</td><td><span class="dot" style="background:' + categoryById(e.category).color + '"></span>' + esc(categoryById(e.category).label) + '</td><td class="num">' + money(e.amount) + '</td></tr>';
      }).join("") +
      '</tbody></table>' +
      '<p><a class="btn" href="#/expenses">All expenses &amp; add one →</a></p>' +
    '</section>' +

    '<section class="card quiet">' +
      '<h2>Household notes</h2>' +
      '<p>Payday is the 1st: the mortgage and the savings transfer go out the same morning, so the money we mean to keep never sits in the spending account. Groceries run about $90 a week at GreenMart — when a week tops $120, something extra (a pantry stock-up or a party) is usually behind it.</p>' +
      '<p><button class="btn btn-ghost" id="reset-data">Reset to the household’s original figures</button></p>' +
    '</section>';

  drawDonut(document.getElementById("donut"), slices, "spent", money0(spent));
  document.getElementById("reset-data").addEventListener("click", function () {
    resetState();
    monthSelect.value = state.month;
    render();
  });
}

/* ---------------- Budget ---------------- */

function renderBudget() {
  var byCat = spentByCategory(state.month);
  var totalBudget = CATEGORIES.reduce(function (s, c) { return s + state.budgets[c.id]; }, 0);
  var totalSpent = monthSpent(state.month);

  var rows = CATEGORIES.map(function (c) {
    var budget = state.budgets[c.id];
    var spent = byCat[c.id] || 0;
    var left = budget - spent;
    var used = pct(spent, budget);
    var over = spent > budget;
    return '<article class="budget-row' + (over ? ' over' : '') + '">' +
      '<div class="budget-info"><span class="dot" style="background:' + c.color + '"></span>' +
      '<div><strong>' + esc(c.label) + '</strong><span class="muted">' + esc(c.note) + '</span></div></div>' +
      '<div class="meter"><span style="width:' + Math.min(used, 100) + '%;' + (over ? 'background:#b3402e' : '') + '"></span></div>' +
      '<div class="budget-figures"><span>Spent <strong>' + money(spent) + '</strong></span>' +
      '<span class="' + (over ? 'bad' : 'good') + '">' + (over ? money(-left) + ' over' : money(left) + ' left') + '</span></div>' +
      '<label class="budget-edit">Monthly budget $ <input type="number" min="0" step="10" value="' + budget + '" data-budget="' + c.id + '" aria-label="Monthly budget for ' + esc(c.label) + '"></label>' +
      '</article>';
  }).join("");

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>Budget for ' + esc(monthLabel()) + '</h1>' +
      '<p>Eleven envelopes, one for each part of household life. Change any monthly amount and the totals update at once.</p>' +
    '</section>' +
    '<section class="cards">' +
      '<div class="card stat"><span class="stat-label">Planned</span><strong>' + money(totalBudget) + '</strong><span class="stat-note">across 11 categories</span></div>' +
      '<div class="card stat"><span class="stat-label">Spent so far</span><strong>' + money(totalSpent) + '</strong><span class="stat-note">' + pct(totalSpent, totalBudget) + '% of the plan</span></div>' +
      '<div class="card stat"><span class="stat-label">Still in the envelopes</span><strong class="' + (totalBudget - totalSpent >= 0 ? 'good' : 'bad') + '">' + money(totalBudget - totalSpent) + '</strong><span class="stat-note">unspent budget</span></div>' +
    '</section>' +
    '<section class="card"><div class="budget-list">' + rows + '</div>' +
    '<p class="hint">Tip: housing and savings are fixed on payday, so the envelopes that actually move are groceries, dining and transport. <a href="#/expenses">Check the spending behind these numbers →</a></p></section>';

  view.querySelectorAll("[data-budget]").forEach(function (input) {
    input.addEventListener("change", function () {
      var value = Math.max(0, Math.round(Number(input.value) || 0));
      state.budgets[input.getAttribute("data-budget")] = value;
      saveState();
      render();
    });
  });
}

/* ---------------- Expenses ---------------- */

function renderExpenses() {
  var all = monthExpenses(state.month);
  var options = '<option value="">All categories</option>' + CATEGORIES.map(function (c) {
    return '<option value="' + c.id + '">' + esc(c.label) + '</option>';
  }).join("");

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>Expenses — ' + esc(monthLabel()) + '</h1>' +
      '<p>Every dollar out, in the order it left. Filter, search, add a new one, or remove a mistake.</p>' +
    '</section>' +
    '<section class="card">' +
      '<div class="filters">' +
        '<label>Category <select id="filter-cat">' + options + '</select></label>' +
        '<label>Search <input type="search" id="filter-q" placeholder="Shop, note, amount…"></label>' +
        '<span class="filter-count" id="filter-count"></span>' +
      '</div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Where</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>' +
      '<tbody id="expense-rows"></tbody></table></div>' +
      '<p class="hint" id="expense-total"></p>' +
    '</section>' +
    '<section class="card">' +
      '<h2>Add an expense</h2>' +
      '<form id="add-expense" class="form-grid">' +
        '<label>Date <input type="date" name="date" value="' + state.month + '-28" required></label>' +
        '<label>Where <input type="text" name="merchant" placeholder="e.g. GreenMart" maxlength="60" required></label>' +
        '<label>Category <select name="category">' + CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + esc(c.label) + '</option>'; }).join("") + '</select></label>' +
        '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
        '<label class="wide">Note <input type="text" name="note" placeholder="What was it for?" maxlength="80"></label>' +
        '<button class="btn wide" type="submit">Add expense</button>' +
      '</form>' +
      '<p class="hint" id="add-status" role="status"></p>' +
    '</section>';

  var catSel = document.getElementById("filter-cat");
  var qInput = document.getElementById("filter-q");

  function applyFilter() {
    var cat = catSel.value;
    var q = qInput.value.trim().toLowerCase();
    var rows = all.filter(function (e, idx) {
      if (cat && e.category !== cat) return false;
      if (q) {
        var hay = (e.merchant + " " + (e.note || "") + " " + e.amount.toFixed(2)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    document.getElementById("expense-rows").innerHTML = rows.length ? rows.map(function (e) {
      var idx = all.indexOf(e);
      return '<tr><td>' + esc(shortDate(e.date)) + '</td><td>' + esc(e.merchant) + '</td>' +
        '<td><span class="dot" style="background:' + categoryById(e.category).color + '"></span>' + esc(categoryById(e.category).label) + '</td>' +
        '<td>' + esc(e.note || "") + '</td><td class="num">' + money(e.amount) + '</td>' +
        '<td><button class="btn btn-small btn-ghost" data-del="' + idx + '" aria-label="Remove ' + esc(e.merchant) + ' expense">×</button></td></tr>';
    }).join("") : '<tr><td colspan="6">Nothing matches — try another category or search.</td></tr>';
    document.getElementById("filter-count").textContent = rows.length + " of " + all.length + " shown";
    document.getElementById("expense-total").textContent = "Shown total: " + money(rows.reduce(function (s, e) { return s + e.amount; }, 0));
    document.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.expenses[state.month].splice(Number(btn.getAttribute("data-del")), 1);
        saveState();
        render();
      });
    });
  }
  catSel.addEventListener("change", applyFilter);
  qInput.addEventListener("input", applyFilter);
  applyFilter();

  document.getElementById("add-expense").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target;
    var entry = {
      date: f.date.value,
      merchant: f.merchant.value.trim(),
      category: f.category.value,
      amount: Math.round(Number(f.amount.value) * 100) / 100,
      note: f.note.value.trim()
    };
    if (!entry.merchant || !(entry.amount > 0)) return;
    state.expenses[state.month].unshift(entry);
    saveState();
    render();
    document.getElementById("add-status").textContent = "Added " + entry.merchant + " — " + money(entry.amount) + ".";
  });
}

/* ---------------- Bills ---------------- */

function renderBills() {
  var unpaid = state.bills.filter(function (b) { return !b.paid; });
  var paid = state.bills.filter(function (b) { return b.paid; });
  var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
  var monthlyTotal = state.bills.reduce(function (s, b) { return s + b.amount; }, 0);

  function billRow(b) {
    return '<article class="bill-row' + (b.paid ? ' paid' : '') + '">' +
      '<div><strong>' + esc(b.name) + '</strong><span class="muted">' + esc(b.note) + (b.autopay ? ' · Autopay on' : ' · Pay manually') + '</span></div>' +
      '<div class="bill-due">Due the ' + b.dueDay + 'th</div>' +
      '<strong>' + money(b.amount) + '</strong>' +
      '<button class="btn ' + (b.paid ? 'btn-ghost' : '') + '" data-bill="' + b.id + '">' + (b.paid ? 'Paid ✓ — undo' : 'Mark paid') + '</button>' +
      '</article>';
  }

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>Bills — ' + esc(monthLabel()) + '</h1>' +
      '<p>The fixed costs, their due days and whether each one is settled. Nothing here should ever surprise the household.</p>' +
    '</section>' +
    '<section class="cards">' +
      '<div class="card stat"><span class="stat-label">Bills this month</span><strong>' + money(monthlyTotal) + '</strong><span class="stat-note">' + state.bills.length + ' recurring bills</span></div>' +
      '<div class="card stat"><span class="stat-label">Still to pay</span><strong>' + money(unpaidTotal) + '</strong><span class="stat-note">' + unpaid.length + ' unpaid</span></div>' +
      '<div class="card stat"><span class="stat-label">Next due</span><strong>' + (unpaid.length ? esc(unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].name.split(" — ")[0]) : "None") + '</strong><span class="stat-note">' + (unpaid.length ? "due the " + unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].dueDay + "th" : "everything is paid") + '</span></div>' +
    '</section>' +
    '<section class="card"><h2>To pay</h2>' +
      (unpaid.length ? '<div class="bill-list">' + unpaid.map(billRow).join("") + '</div>' : '<p>All bills are paid. Enjoy the quiet.</p>') +
    '</section>' +
    '<section class="card"><h2>Paid</h2>' +
      (paid.length ? '<div class="bill-list">' + paid.map(billRow).join("") + '</div>' : '<p>Nothing paid yet this month.</p>') +
    '</section>' +
    '<section class="card"><h2>Add a bill</h2>' +
      '<form id="add-bill" class="form-grid">' +
        '<label class="wide">Name <input type="text" name="name" placeholder="e.g. Water — City Water" maxlength="60" required></label>' +
        '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
        '<label>Due day <input type="number" name="dueDay" min="1" max="31" value="15" required></label>' +
        '<label>Autopay <select name="autopay"><option value="yes">On</option><option value="no">Off — pay manually</option></select></label>' +
        '<button class="btn wide" type="submit">Add bill</button>' +
      '</form><p class="hint" id="bill-status" role="status"></p></section>';

  view.querySelectorAll("[data-bill]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var bill = state.bills.filter(function (b) { return b.id === btn.getAttribute("data-bill"); })[0];
      if (bill) { bill.paid = !bill.paid; saveState(); render(); }
    });
  });

  document.getElementById("add-bill").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target;
    state.bills.push({
      id: "bill-" + Date.now(),
      name: f.name.value.trim(),
      amount: Math.round(Number(f.amount.value) * 100) / 100,
      dueDay: Math.min(31, Math.max(1, Number(f.dueDay.value) || 15)),
      autopay: f.autopay.value === "yes",
      paid: false,
      note: "Added by the household"
    });
    state.bills.sort(function (a, b) { return a.dueDay - b.dueDay; });
    saveState();
    render();
    document.getElementById("bill-status").textContent = "Bill added — it now appears under To pay.";
  });
}

/* ---------------- Goals ---------------- */

function renderGoals() {
  var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
  var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>Savings goals</h1>' +
      '<p>What the household is saving for, how far along each goal is, and what is left to go.</p>' +
    '</section>' +
    '<section class="cards">' +
      '<div class="card stat"><span class="stat-label">Saved across all goals</span><strong>' + money(totalSaved) + '</strong><span class="stat-note">' + pct(totalSaved, totalTarget) + '% of the way there</span></div>' +
      '<div class="card stat"><span class="stat-label">Still to save</span><strong>' + money(totalTarget - totalSaved) + '</strong><span class="stat-note">across ' + state.goals.length + ' goals</span></div>' +
      '<div class="card stat"><span class="stat-label">Monthly to savings</span><strong>' + money(state.budgets.savings) + '</strong><span class="stat-note">moved on payday — <a href="#/budget">change it</a></span></div>' +
    '</section>' +
    '<section class="grid-2">' +
    state.goals.map(function (g) {
      var left = g.target - g.saved;
      return '<article class="card goal-card">' +
        '<h2>' + esc(g.name) + '</h2>' +
        '<p class="muted">' + esc(g.note) + '</p>' +
        '<p class="goal-figures"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' <span class="muted">· ' + money(left) + ' to go</span></p>' +
        '<div class="meter big"><span style="width:' + pct(g.saved, g.target) + '%"></span></div>' +
        '<p class="goal-pct">' + pct(g.saved, g.target) + '% funded</p>' +
        '<form class="contribute" data-goal="' + g.id + '">' +
          '<label>Add to this goal ($) <input type="number" min="1" value="50" required></label>' +
          '<button class="btn" type="submit">Add money</button>' +
        '</form></article>';
    }).join("") +
    '</section>' +
    '<section class="card"><h2>Start a new goal</h2>' +
      '<form id="add-goal" class="form-grid">' +
        '<label class="wide">Goal <input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>' +
        '<label>Target ($) <input type="number" name="target" min="1" placeholder="1000" required></label>' +
        '<label>Already saved ($) <input type="number" name="saved" min="0" value="0"></label>' +
        '<label class="wide">Why this goal? <input type="text" name="note" placeholder="A sentence about it" maxlength="80"></label>' +
        '<button class="btn wide" type="submit">Add goal</button>' +
      '</form><p class="hint" id="goal-status" role="status"></p></section>';

  view.querySelectorAll(".contribute").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var goal = state.goals.filter(function (g) { return g.id === form.getAttribute("data-goal"); })[0];
      var amount = Math.round(Number(form.querySelector("input").value) || 0);
      if (goal && amount > 0) {
        goal.saved += amount;
        saveState();
        render();
        document.getElementById("goal-status").textContent = "Added " + money(amount) + " to " + goal.name + ".";
      }
    });
  });

  document.getElementById("add-goal").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target;
    state.goals.push({
      id: "goal-" + Date.now(),
      name: f.name.value.trim(),
      target: Math.round(Number(f.target.value) || 0),
      saved: Math.round(Number(f.saved.value) || 0),
      note: f.note.value.trim() || "A new household goal"
    });
    saveState();
    render();
    document.getElementById("goal-status").textContent = "Goal added.";
  });
}

/* ---------------- Reports ---------------- */

function renderReports() {
  var byCat = spentByCategory(state.month);
  var rows = CATEGORIES.map(function (c) {
    return { label: c.label, color: c.color, budget: state.budgets[c.id], spent: byCat[c.id] || 0 };
  }).sort(function (a, b) { return b.spent - a.spent; });
  var spent = monthSpent(state.month);
  var income = monthIncome(state.month);
  var top = rows[0];
  var over = rows.filter(function (r) { return r.spent > r.budget; });
  var groceryWeeks = (byCat.groceries || 0) / 4;

  view.innerHTML =
    '<section class="page-head">' +
      '<h1>Report — ' + esc(monthLabel()) + '</h1>' +
      '<p>Six months of income against spending, and what ' + esc(monthLabel()) + ' actually looked like, in plain words.</p>' +
    '</section>' +
    '<section class="card">' +
      '<h2>Income vs spending, last six months</h2>' +
      '<canvas id="bars" aria-label="Bar chart of income versus spending for the last six months"></canvas>' +
      '<p class="hint">Green is money in, amber is money out. November’s income is the highest of the six months — Maya’s quarterly bonus — while spending stayed close to its usual level.</p>' +
    '</section>' +
    '<section class="grid-2">' +
      '<div class="card"><h2>Where ' + esc(monthLabel()) + ' went</h2>' +
        '<table class="table"><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td><span class="dot" style="background:' + r.color + '"></span>' + esc(r.label) + '</td><td class="num">' + money(r.budget) + '</td><td class="num">' + money(r.spent) + '</td><td class="num ' + (r.budget - r.spent >= 0 ? 'good' : 'bad') + '">' + money(r.budget - r.spent) + '</td></tr>';
        }).join("") +
        '</tbody></table></div>' +
      '<div class="card"><h2>What this month says</h2>' +
        '<ul class="insights">' +
          '<li><strong>' + esc(top.label) + '</strong> was the biggest spend at ' + money(top.spent) + ' — ' + pct(top.spent, spent) + '% of everything out.</li>' +
          '<li>The household kept <strong>' + money(income - spent) + '</strong> of its ' + money(income) + ' income — a ' + pct(income - spent, income) + '% savings rate.</li>' +
          '<li>Groceries averaged <strong>' + money(groceryWeeks) + ' a week</strong>, close to the household’s usual $90.</li>' +
          (over.length
            ? '<li><strong>' + over.map(function (r) { return esc(r.label); }).join(", ") + '</strong> went over budget — worth a look before next month.</li>'
            : '<li>No category went over budget this month.</li>') +
          '<li>November’s bonus went straight to the emergency fund — the goal is now ' + pct(state.goals[0].saved, state.goals[0].target) + '% funded.</li>' +
        '</ul>' +
        '<p><a class="btn" href="#/goals">Check the goals →</a></p>' +
        '<p><a class="btn btn-ghost" href="#/budget">Adjust next month’s budget →</a></p>' +
      '</div>' +
    '</section>';

  drawGroupedBars(document.getElementById("bars"),
    HISTORY.map(function (h) { return { label: h.month.replace(" 2026", ""), a: h.income, b: h.spent }; }),
    "Income", "Spending");
}

/* ---------------- Router ---------------- */

var ROUTES = {
  dashboard: renderDashboard,
  budget: renderBudget,
  expenses: renderExpenses,
  bills: renderBills,
  goals: renderGoals,
  reports: renderReports
};

function render() {
  var hash = (location.hash || "#/").replace(/^#\/?/, "");
  var route = ROUTES[hash] ? hash : "dashboard";
  navActive(route);
  ROUTES[route]();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();

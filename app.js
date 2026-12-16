const defaultBikes = [
  { make: "Triumph", model: "Bonneville T120", year: 2025, price: 12995, condition: "New", category: "Roadster", stock: "MH-1048", color: "green" },
  { make: "BMW", model: "R 1300 GS", year: 2025, price: 18995, condition: "New", category: "Adventure", stock: "MH-1042", color: "blue" },
  { make: "Honda", model: "CB650R", year: 2024, price: 8999, condition: "Certified pre-owned", category: "Roadster", stock: "MH-1036", color: "sand" },
  { make: "Kawasaki", model: "Ninja ZX-6R", year: 2023, price: 10499, condition: "Used", category: "Sport", stock: "MH-1031", color: "green" },
  { make: "Harley-Davidson", model: "Sportster S", year: 2024, price: 15499, condition: "Used", category: "Cruiser", stock: "MH-1027", color: "sand" }
];
const sales = [
  { initials: "MK", name: "Marcus King", bike: "Triumph Street Triple RS", price: "$12,450", time: "Today, 10:42 AM", color: "green" },
  { initials: "AL", name: "Amelia Lee", bike: "Honda Rebel 500", price: "$6,299", time: "Today, 9:18 AM", color: "" },
  { initials: "TR", name: "Theo Rivers", bike: "BMW F 900 R", price: "$9,850", time: "Yesterday, 4:36 PM", color: "orange" },
  { initials: "SP", name: "Sofia Patel", bike: "Yamaha MT-07", price: "$7,699", time: "Yesterday, 1:05 PM", color: "green" }
];
const defaultCustomers = [
  { initials: "MK", name: "Marcus King", detail: "Triumph Street Triple RS · Today", spend: "$12,450" },
  { initials: "AL", name: "Amelia Lee", detail: "Honda Rebel 500 · Today", spend: "$6,299" },
  { initials: "TR", name: "Theo Rivers", detail: "BMW F 900 R · Yesterday", spend: "$9,850" },
  { initials: "SP", name: "Sofia Patel", detail: "Yamaha MT-07 · Yesterday", spend: "$7,699" },
  { initials: "JW", name: "Jamie Wilson", detail: "Service customer · Dec 10", spend: "$420" }
];
const defaultAppointments = [
  { date: "TODAY · 11:30 AM", title: "Annual service", bike: "Triumph Tiger 900 GT", customer: "Oliver Grant", status: "Checked in" },
  { date: "TODAY · 2:00 PM", title: "First service · 1,000 mi", bike: "Honda CB650R", customer: "Nina Foster", status: "Confirmed" },
  { date: "TOMORROW · 9:00 AM", title: "Brake inspection", bike: "BMW R 1250 GS", customer: "Ethan Brooks", status: "Confirmed" },
  { date: "THU, DEC 18 · 1:30 PM", title: "Winter tune-up", bike: "Kawasaki Z900", customer: "Chloe Bennett", status: "Awaiting" },
  { date: "FRI, DEC 19 · 10:00 AM", title: "Tire replacement", bike: "Yamaha Tenere 700", customer: "Noah Scott", status: "Confirmed" }
];
let customers = loadCollection("motohaus-customers", defaultCustomers);
let appointments = loadCollection("motohaus-appointments", defaultAppointments);
let bikes = loadBikes();
let activePage = "overview";
let toastTimer;

function loadBikes() {
  try {
    const saved = localStorage.getItem("motohaus-bikes");
    return saved ? JSON.parse(saved) : defaultBikes.slice();
  } catch (error) {
    console.error("Could not load saved inventory.", error);
    return defaultBikes.slice();
  }
}

function loadCollection(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback.slice();
  } catch (error) {
    console.error(`Could not load ${key}.`, error);
    return fallback.slice();
  }
}

function saveCollection(key, collection) {
  try {
    localStorage.setItem(key, JSON.stringify(collection));
    return true;
  } catch (error) {
    console.error(`Could not save ${key}.`, error);
    return false;
  }
}

function saveBikes() {
  try {
    localStorage.setItem("motohaus-bikes", JSON.stringify(bikes));
    return true;
  } catch (error) {
    console.error("Could not save inventory.", error);
    return false;
  }
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function bikeRows(list) {
  if (!list.length) return '<tr><td colspan="5"><div class="empty-state">No motorcycles match your search.</div></td></tr>';
  return list.map((bike) => {
    const conditionClass = bike.condition === "Used" ? "used" : bike.condition === "Certified pre-owned" ? "certified" : "";
    return `<tr><td><div class="bike-cell"><span class="bike-thumb ${bike.color || "green"}">◈</span><span><strong>${escapeHtml(bike.make)} ${escapeHtml(bike.model)}</strong><small>${bike.year} · ${escapeHtml(bike.category)} · ${escapeHtml(bike.stock)}</small></span></div></td><td>${bike.year}</td><td><span class="condition-badge ${conditionClass}">${escapeHtml(bike.condition)}</span></td><td class="table-price">${money(Number(bike.price))}</td><td><button class="row-menu" aria-label="More options">···</button></td></tr>`;
  }).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function statCard(label, value, change, foot, symbol) {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-symbol">${symbol}</span></div><div class="stat-value">${value}<span class="stat-change">${change}</span></div><div class="stat-foot">${foot}</div></article>`;
}

function chartMarkup() {
  return `<div class="chart-wrap"><svg viewBox="0 0 620 190" role="img" aria-label="Sales revenue chart from June to December"><defs><linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#6c9a78" stop-opacity=".2"/><stop offset="100%" stop-color="#6c9a78" stop-opacity="0"/></linearGradient></defs><line x1="38" y1="22" x2="608" y2="22" class="chart-grid"/><line x1="38" y1="64" x2="608" y2="64" class="chart-grid"/><line x1="38" y1="106" x2="608" y2="106" class="chart-grid"/><line x1="38" y1="148" x2="608" y2="148" class="chart-grid"/><text x="0" y="25" class="chart-label">$40k</text><text x="0" y="67" class="chart-label">$30k</text><text x="0" y="109" class="chart-label">$20k</text><text x="0" y="151" class="chart-label">$10k</text><path class="chart-fill" d="M48 120 L140 96 L232 108 L324 65 L416 78 L508 36 L598 49 L598 150 L48 150 Z"/><path class="chart-line" d="M48 120 L140 96 L232 108 L324 65 L416 78 L508 36 L598 49"/><circle cx="48" cy="120" r="3" class="chart-dot"/><circle cx="140" cy="96" r="3" class="chart-dot"/><circle cx="232" cy="108" r="3" class="chart-dot"/><circle cx="324" cy="65" r="3" class="chart-dot"/><circle cx="416" cy="78" r="3" class="chart-dot"/><circle cx="508" cy="36" r="3" class="chart-dot"/><circle cx="598" cy="49" r="3" class="chart-dot"/><text x="43" y="175" class="chart-label">JUN</text><text x="135" y="175" class="chart-label">JUL</text><text x="227" y="175" class="chart-label">AUG</text><text x="319" y="175" class="chart-label">SEP</text><text x="411" y="175" class="chart-label">OCT</text><text x="503" y="175" class="chart-label">NOV</text><text x="590" y="175" class="chart-label">DEC</text></svg></div>`;
}

function renderOverview() {
  const featured = bikes.slice(0, 4);
  return `<div class="page-heading"><div><span class="eyebrow" id="overview-date"></span><h1>Good morning, Jordan <span>☀</span></h1><p>Here's what's happening at your dealership today.</p></div><div class="heading-actions"><button class="button button-light" data-action="export">↓ &nbsp;Export report</button><button class="button button-dark" data-action="add-bike">＋ &nbsp;Add motorcycle</button></div></div>
  <section class="stats-grid">${statCard("Total inventory", bikes.length, "↗ 8.2%", "Motorcycles in your showroom", "◈")}${statCard("Monthly revenue", "$48,290", "↗ 12.4%", "vs. $42,970 last month", "$")}${statCard("Units sold", "24", "↗ 6.1%", "This month · 18 last month", "↗")}${statCard("Service bookings", "12", "↗ 3 new", "2 appointments today", "⚙")}</section>
  <section class="dashboard-grid"><article class="panel"><div class="panel-heading"><div><div class="panel-title">Revenue overview</div><div class="panel-subtitle">Sales performance over the last 7 months</div></div><select class="filter-select" aria-label="Revenue period"><option>Last 7 months</option><option>This year</option></select></div>${chartMarkup()}</article><article class="panel"><div class="panel-heading"><div><div class="panel-title">Recent activity</div><div class="panel-subtitle">Your latest showroom sales</div></div><button class="text-link" data-page-link="sales">View all</button></div><div class="activity-list">${sales.slice(0, 3).map((sale) => `<div class="activity-row"><span class="activity-avatar ${sale.color}">${sale.initials}</span><span class="activity-copy"><strong>${sale.name}</strong><small>${sale.bike} · ${sale.time}</small></span><span class="activity-price">${sale.price}</span></div>`).join("")}</div></article></section>
  <section class="panel inventory-panel"><div class="panel-heading"><div><div class="panel-title">Showroom inventory</div><div class="panel-subtitle">${bikes.length} motorcycles currently listed</div></div><button class="text-link" data-page-link="inventory">View inventory →</button></div><div class="inventory-scroll"><table class="inventory-table"><thead><tr><th>MOTORCYCLE</th><th>YEAR</th><th>CONDITION</th><th>PRICE</th><th></th></tr></thead><tbody>${bikeRows(featured)}</tbody></table></div></section>`;
}

function renderInventory() {
  return `<div class="page-heading"><div><span class="eyebrow">SHOWROOM MANAGEMENT</span><h1>Inventory</h1><p>Keep your showroom up to date and ready to ride.</p></div><div class="heading-actions"><button class="button button-dark" data-action="add-bike">＋ &nbsp;Add motorcycle</button></div></div>
  <div class="stats-grid">${statCard("Total motorcycles", bikes.length, "", "Across all categories", "◈")}${statCard("New arrivals", bikes.filter((bike) => bike.condition === "New").length, "", "Ready for the showroom", "✦")}${statCard("Used & certified", bikes.filter((bike) => bike.condition !== "New").length, "", "Pre-owned inventory", "↻")}${statCard("Total stock value", money(bikes.reduce((sum, bike) => sum + Number(bike.price), 0)), "", "Current listed value", "$")}</div>
  <section class="panel inventory-panel"><div class="inventory-toolbar"><label class="search-box"><span>⌕</span><input id="inventory-search" placeholder="Search make, model, or stock #" /></label><select class="filter-select" id="condition-filter"><option value="">All conditions</option><option>New</option><option>Used</option><option>Certified pre-owned</option></select><select class="filter-select" id="category-filter"><option value="">All categories</option><option>Adventure</option><option>Cruiser</option><option>Roadster</option><option>Sport</option><option>Touring</option></select></div><div class="inventory-scroll"><table class="inventory-table"><thead><tr><th>MOTORCYCLE</th><th>YEAR</th><th>CONDITION</th><th>PRICE</th><th></th></tr></thead><tbody id="inventory-rows">${bikeRows(bikes)}</tbody></table></div></section>`;
}

function renderSales() {
  return `<div class="page-heading"><div><span class="eyebrow">DEAL PERFORMANCE</span><h1>Sales</h1><p>Track showroom activity and celebrate every ride.</p></div><div class="heading-actions"><button class="button button-light" data-action="export">↓ &nbsp;Export report</button></div></div><section class="stats-grid">${statCard("Revenue this month", "$48,290", "↗ 12.4%", "vs. $42,970 last month", "$")}${statCard("Units sold", "24", "↗ 6.1%", "vs. 18 last month", "↗")}${statCard("Average sale", "$8,045", "↗ 4.3%", "Per motorcycle sold", "◫")}${statCard("Open deals", "7", "3 new", "Awaiting completion", "◎")}</section><section class="panel"><div class="panel-heading"><div><div class="panel-title">Recent sales</div><div class="panel-subtitle">Completed transactions at Northside Moto</div></div><select class="filter-select"><option>This month</option><option>Last month</option></select></div><div class="activity-list">${sales.map((sale) => `<div class="activity-row"><span class="activity-avatar ${sale.color}">${sale.initials}</span><span class="activity-copy"><strong>${sale.name}</strong><small>${sale.bike} · ${sale.time}</small></span><span class="activity-price">${sale.price}</span></div>`).join("")}</div></section>`;
}

function renderCustomers() {
  return `<div class="page-heading"><div><span class="eyebrow">YOUR RIDING COMMUNITY</span><h1>Customers</h1><p>Build lasting relationships, one ride at a time.</p></div><div class="heading-actions"><button class="button button-dark" data-action="new-customer">＋ &nbsp;Add customer</button></div></div><section class="stats-grid">${statCard("Total customers", "1,284", "↗ 8.3%", "Across all time", "♧")}${statCard("New this month", "36", "↗ 12.5%", "vs. 32 last month", "＋")}${statCard("Returning riders", "42%", "↗ 3.2%", "Customer retention", "↻")}${statCard("Lifetime value", "$6,840", "↗ 5.7%", "Average per customer", "$")}</section><section class="panel"><div class="panel-heading"><div><div class="panel-title">Recent customers</div><div class="panel-subtitle">Your latest customer relationships</div></div><button class="text-link" data-action="export">Export list ↓</button></div><div class="activity-list">${customers.map((customer, i) => `<div class="activity-row"><span class="activity-avatar ${i % 2 ? "green" : ""}">${customer.initials}</span><span class="activity-copy"><strong>${customer.name}</strong><small>${customer.detail}</small></span><span class="activity-price">${customer.spend}</span></div>`).join("")}</div></section>`;
}

function renderService() {
  return `<div class="page-heading"><div><span class="eyebrow">AFTERCARE & WORKSHOP</span><h1>Service desk</h1><p>Keep every rider in top shape and back on the road.</p></div><div class="heading-actions"><button class="button button-dark" data-action="new-service">＋ &nbsp;Book service</button></div></div><section class="stats-grid">${statCard("Today's bookings", "2", "1 checked in", "Next up at 2:00 PM", "⚙")}${statCard("This week", "12", "3 new", "Workshop appointments", "◷")}${statCard("Awaiting approval", "3", "Needs attention", "Quotes sent to customers", "◎")}${statCard("Workshop revenue", "$4,820", "↗ 9.2%", "This month", "$")}</section><div class="service-grid">${appointments.map((appointment) => `<article class="panel service-card"><span class="service-date">${appointment.date}</span><h3>${appointment.title}</h3><p>${appointment.bike}</p><div class="service-bottom"><span>${appointment.customer}</span><span class="status-badge">${appointment.status}</span></div></article>`).join("")}</div>`;
}

const pageRenderers = { overview: renderOverview, inventory: renderInventory, sales: renderSales, customers: renderCustomers, service: renderService };

function showPage(page) {
  if (!pageRenderers[page]) return;
  activePage = page;
  document.querySelectorAll(".nav-item[data-page]").forEach((item) => item.classList.toggle("active", item.dataset.page === page));
  document.getElementById("breadcrumb-current").textContent = page === "service" ? "Service" : page.charAt(0).toUpperCase() + page.slice(1);
  document.getElementById("page-content").innerHTML = pageRenderers[page]();
  if (page === "overview") {
    document.getElementById("overview-date").textContent = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date()).toUpperCase();
  }
  document.getElementById("inventory-count").textContent = bikes.length;
  document.querySelector(".sidebar").classList.remove("mobile-open");
  if (page === "inventory") bindInventoryFilters();
}

function bindInventoryFilters() {
  const search = document.getElementById("inventory-search");
  const condition = document.getElementById("condition-filter");
  const category = document.getElementById("category-filter");
  const update = () => {
    const query = search.value.trim().toLowerCase();
    const visible = bikes.filter((bike) => {
      const text = `${bike.make} ${bike.model} ${bike.stock}`.toLowerCase();
      return text.includes(query) && (!condition.value || bike.condition === condition.value) && (!category.value || bike.category === category.value);
    });
    document.getElementById("inventory-rows").innerHTML = bikeRows(visible);
  };
  [search, condition, category].forEach((element) => element.addEventListener("input", update));
  [condition, category].forEach((element) => element.addEventListener("change", update));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Your CSV report has been downloaded.");
}

function exportCurrentReport() {
  const date = new Date().toISOString().slice(0, 10);
  if (activePage === "customers") {
    downloadCsv(`motohaus-customers-${date}.csv`, [["Name", "Recent activity", "Lifetime spend"], ...customers.map((customer) => [customer.name, customer.detail, customer.spend])]);
  } else if (activePage === "sales") {
    downloadCsv(`motohaus-sales-${date}.csv`, [["Customer", "Motorcycle", "Amount", "Date"], ...sales.map((sale) => [sale.name, sale.bike, sale.price, sale.time])]);
  } else {
    downloadCsv(`motohaus-inventory-${date}.csv`, [["Make", "Model", "Year", "Condition", "Category", "Stock number", "Price"], ...bikes.map((bike) => [bike.make, bike.model, bike.year, bike.condition, bike.category, bike.stock, bike.price])]);
  }
}

function openBikeDialog() {
  document.getElementById("bike-dialog").showModal();
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (id === "service-dialog") {
    document.getElementById("service-date").value = new Date().toISOString().slice(0, 10);
  }
  dialog.showModal();
}

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const error = document.getElementById("login-error");
  if (email !== "demo@motohaus.com" || password !== "ride2026") {
    error.textContent = "That email and password don't match. Try the demo access details below.";
    return;
  }
  error.textContent = "";
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app-screen").classList.remove("hidden");
  document.getElementById("today-date").textContent = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(new Date());
  showPage("overview");
});

document.querySelector(".password-toggle").addEventListener("click", (event) => {
  const field = document.getElementById("password");
  const visible = field.type === "password";
  field.type = visible ? "text" : "password";
  event.currentTarget.textContent = visible ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-label", visible ? "Hide password" : "Show password");
});

document.getElementById("forgot-link").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Password reset is available through your dealer administrator.");
});

document.querySelectorAll(".nav-item[data-page]").forEach((item) => item.addEventListener("click", () => showPage(item.dataset.page)));
document.getElementById("page-content").addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  const pageLink = event.target.closest("[data-page-link]");
  if (action) {
    if (action.dataset.action === "add-bike") openBikeDialog();
    else if (action.dataset.action === "export") exportCurrentReport();
    else if (action.dataset.action === "new-customer") openDialog("customer-dialog");
    else if (action.dataset.action === "new-service") openDialog("service-dialog");
  }
  if (pageLink) showPage(pageLink.dataset.pageLink);
});

document.getElementById("bike-dialog").querySelector(".dialog-close").addEventListener("click", () => document.getElementById("bike-dialog").close());
document.getElementById("bike-dialog").querySelector(".dialog-cancel").addEventListener("click", () => document.getElementById("bike-dialog").close());
document.getElementById("bike-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  bikes.unshift({
    make: data.get("make").trim(),
    model: data.get("model").trim(),
    year: Number(data.get("year")),
    price: Number(data.get("price")),
    condition: data.get("condition"),
    category: data.get("category"),
    stock: `MH-${1050 + bikes.length}`,
    color: ["green", "blue", "sand"][bikes.length % 3]
  });
  const saved = saveBikes();
  form.reset();
  document.getElementById("bike-year").value = new Date().getFullYear();
  document.getElementById("bike-dialog").close();
  showPage(activePage);
  showToast(saved ? "Motorcycle added to your inventory." : "Motorcycle added for this session, but couldn't be saved.");
});

document.querySelectorAll("#customer-dialog .dialog-close, #customer-dialog .dialog-cancel, #service-dialog .dialog-close, #service-dialog .dialog-cancel").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.getElementById("customer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = data.get("name").trim();
  customers.unshift({
    initials: name.split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join(""),
    name,
    detail: `${data.get("email").trim()} · Added today`,
    spend: "$0"
  });
  const saved = saveCollection("motohaus-customers", customers);
  event.currentTarget.reset();
  document.getElementById("customer-dialog").close();
  showPage(activePage);
  showToast(saved ? "Customer added to your list." : "Customer added for this session, but couldn't be saved.");
});

document.getElementById("service-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const date = new Date(`${data.get("date")}T${data.get("time")}`);
  const dateLabel = `${date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).toUpperCase()} · ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  appointments.unshift({
    date: dateLabel,
    title: data.get("type"),
    bike: data.get("bike").trim(),
    customer: data.get("customer").trim(),
    status: "Confirmed"
  });
  const saved = saveCollection("motohaus-appointments", appointments);
  event.currentTarget.reset();
  document.getElementById("service-dialog").close();
  showPage(activePage);
  showToast(saved ? "Service appointment booked." : "Appointment booked for this session, but couldn't be saved.");
});

document.getElementById("signout-button").addEventListener("click", () => {
  document.getElementById("app-screen").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("password").value = "ride2026";
});
document.getElementById("mobile-menu").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("mobile-open"));
document.getElementById("support-button").addEventListener("click", () => showToast("Reach your dealer team at support@motohaus.com."));
document.getElementById("settings-button").addEventListener("click", () => showToast("Workspace settings are managed by your administrator."));
document.getElementById("inventory-count").textContent = bikes.length;

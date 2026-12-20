const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

 

const MENU_VERSION = 2;

 

// Each menu card represents one meal slot from the uploaded weekly mess timetable.

const weeklyMenu = [

  ["Monday", "Breakfast", "Idli (2) + Vada (2)\nSambhar + white chutney"],

  ["Monday", "Lunch", "Fish curry with vegetables / Rajma, dahi"],

  ["Monday", "Snacks", "Veg patties OR bread + peanut butter / plain butter"],

  ["Monday", "Dinner", "Puri + aloo dum + rajbhog / sondesh (no roti)"],

  ["Tuesday", "Breakfast", "Mung chila (2)\nDhania-pudina chutney + sprouts OR cornflakes + hot milk"],

  ["Tuesday", "Lunch", "Egg curry / Kadi pakoda / Khasla saag\nSeasonal fruits"],

  ["Tuesday", "Snacks", "Samosa (2) OR bread + peanut butter / plain butter"],

  ["Tuesday", "Dinner", "Avial / Lobia + suji halwa"],

  ["Wednesday", "Breakfast", "Peas kachori (4) + ghugni"],

  ["Wednesday", "Lunch", "Fish curry / Mushroom masala + dahi tadka"],

  ["Wednesday", "Snacks", "Veg momos (4) OR bread + peanut butter / plain butter"],

  ["Wednesday", "Dinner", "Chicken kosa / Palak paneer + veg pulao + badam chikki"],

  ["Thursday", "Breakfast", "Masala oats / Uttapam (2) + white chutney + sambhar"],

  ["Thursday", "Lunch", "Basmati jeera rice, dal fry, barbatti-aloo fry / karela-aloo fry, dahi"],

  ["Thursday", "Snacks", "Paruppu varai (2) OR bread + peanut butter / plain butter"],

  ["Thursday", "Dinner", "Gobi aloo masala + papdi chat"],

  ["Friday", "Breakfast", "Aloo paratha (2) + raita + raw amla chutney + sprouts"],

  ["Friday", "Lunch", "Fish mustard / Soyabean bhurji, kala chana"],

  ["Friday", "Snacks", "Vermicelli upma OR bread + peanut butter / plain butter"],

  ["Friday", "Dinner", "Hariyali chicken / Methi malai matar paneer + plain basmati rice + chocolate"],

  ["Saturday", "Breakfast", "Masala dosa (2) + white chutney + sambhar"],

  ["Saturday", "Lunch", "Sukto + kabuli chhole + tender coconut (1)"],

  ["Saturday", "Snacks", "Pasta OR bread + peanut butter / plain butter"],

  ["Saturday", "Dinner", "Khichdi + cabbage sabji + beguni / chutney + roasted papad"],

  ["Sunday", "Breakfast", "Vegetable pancake (2) + peanut chutney + sprouts OR cornflakes + hot milk"],

  ["Sunday", "Lunch", "Chicken biryani with aloo + half egg / Basanti pulao + paneer pasanda + dhania-pudina raita + ice-cream"],

  ["Sunday", "Snacks", "Sweetcorn chat OR bread + peanut butter / plain butter"],

  ["Sunday", "Dinner", "Dal tadka + jalebi (2)"]

];

 

const commonByMeal = {

  Breakfast: "Common: Banana (2) / boiled egg (1) + banana (1); tea, bread, butter and jam.",

  Lunch: "Common: Rice, dal, sambhar, roti, salad, onion and green chilly.",

  Snacks: "Common: Tea (Monday–Friday) / coffee (Saturday–Sunday).",

  Dinner: "Common: Rice, dal, sambhar, roti, onion and green chilly."

};

 

const defaultMenu = weeklyMenu.map(([day, meal, name], index) => ({

  id: 101 + index,

  name,

  day,

  meal,

  category: "Menu",

  special: false,

  ratings: [],

  common: commonByMeal[meal]

}));

 

const defaultData = {

  menu: defaultMenu,

  menuVersion: MENU_VERSION,

  feedback: [

    { id: 1, category: "Taste", text: "Loved the variety in the menu!", status: "Resolved" },

    { id: 2, category: "Hygiene", text: "Please keep more tissue boxes near the counter.", status: "Pending" }

  ],

  poll: {

    question: "Which special dinner would you like to see next?",

    options: [

      { id: 1, label: "Chole Bhature", votes: 12 },

      { id: 2, label: "Veg Biryani", votes: 18 },

      { id: 3, label: "Paneer Special", votes: 15 }

    ],

    voted: false

  }

};

 

function loadStore() {

  try {

    const saved = JSON.parse(localStorage.getItem("hallbite_data"));

    if (!saved) return structuredClone(defaultData);

 

    // Replace the old incomplete demo menu once, while preserving feedback,

    // poll results, and any dishes the admin added.

    if (saved.menuVersion !== MENU_VERSION) {

      const customDishes = (saved.menu || []).filter(d => Number(d.id) > 5);

      return {

        ...defaultData,

        ...saved,

        menu: [...defaultMenu.map(d => ({ ...d, ratings: [] })), ...customDishes],

        menuVersion: MENU_VERSION

      };

    }

    return { ...defaultData, ...saved };

  } catch (error) {

    console.warn("Could not read saved HallBite data. Loading the weekly menu.", error);

    return structuredClone(defaultData);

  }

}

 

let store = loadStore();

function saveStore() {

  localStorage.setItem("hallbite_data", JSON.stringify(store));

}

function escapeHTML(value = "") {

  return String(value).replace(/[&<>"']/g, char => ({

    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"

  })[char]);

}

function getAvgRating(ratings = []) {

  if (!ratings.length) return "—";

  return (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);

}

 

// Navigation

document.querySelectorAll(".tab-btn").forEach(btn => {

  btn.addEventListener("click", () => {

    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));

    document.querySelectorAll(".tab-content").forEach(s => s.classList.remove("active"));

    btn.classList.add("active");

    document.getElementById(btn.dataset.tab).classList.add("active");

    renderAll();

  });

});

 

// Home

// These highlights are part of the website itself, so every visitor sees

// the same special dish for the current day (unlike browser localStorage).

const specialDishByDay = {

  Tuesday: { dish: "Samosa", meal: "Snacks" },

  Wednesday: { dish: "Veg momos", meal: "Snacks" },

  Thursday: { dish: "Papdi chat", meal: "Dinner" },

  Friday: { dish: "Chocolate", meal: "Dinner" },

  Saturday: { dish: "Tender coconut", meal: "Lunch" },

  Sunday: { dish: "Ice cream", meal: "Lunch" }

};

 

function renderHome() {

  const today = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date());

  const todaySpecial = specialDishByDay[today];

 

  document.getElementById("today-special").innerHTML = todaySpecial

    ? `<p><strong>${escapeHTML(todaySpecial.dish)}</strong> · ${escapeHTML(todaySpecial.meal)}</p>`

    : `<p>No special dish announced for ${today}.</p>`;

 

  const rated = store.menu.filter(d => d.ratings && d.ratings.length);

  const top = rated.sort((a, b) => Number(getAvgRating(b.ratings)) - Number(getAvgRating(a.ratings)))[0];

  document.getElementById("top-rated").innerHTML = top

    ? `<p><strong>${escapeHTML(top.day)} ${escapeHTML(top.meal)}</strong> — ⭐ ${getAvgRating(top.ratings)} / 5</p>`

    : "<p>No ratings yet. Be the first to rate a meal!</p>";

}

 

// Menu: filter by day, meal, and any text in the meal description.

function renderMenu() {

  const day = document.getElementById("day-filter").value;

  const meal = document.getElementById("meal-filter").value;

  const search = document.getElementById("menu-search").value.trim().toLowerCase();

 

  const filtered = store.menu.filter(d =>

    (day === "All" || d.day === day) &&

    (meal === "All" || d.meal === meal) &&

    `${d.name} ${d.day} ${d.meal} ${d.common || ""}`.toLowerCase().includes(search)

  ).sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||

      ["Breakfast", "Lunch", "Snacks", "Dinner"].indexOf(a.meal) - ["Breakfast", "Lunch", "Snacks", "Dinner"].indexOf(b.meal));

 

  document.getElementById("menu-list").innerHTML = filtered.length

    ? filtered.map(d => `

      <article class="dish-card meal-card">

        <h4>${escapeHTML(d.day)} · ${escapeHTML(d.meal)}</h4>

        <p class="meal-items">${escapeHTML(d.name)}</p>

        <div class="meal-meta">

          <span class="badge">${escapeHTML(d.category || "Menu")}</span>

          ${d.special ? '<span class="badge special">Today’s Highlight</span>' : ""}

          <span class="badge">⭐ ${getAvgRating(d.ratings)}${d.ratings?.length ? ` (${d.ratings.length})` : ""}</span>

        </div>

        ${d.common ? `<p class="common-items">${escapeHTML(d.common)}</p>` : ""}

      </article>

    `).join("")

    : '<p class="empty-state">No matching meals found. Try another search or filter.</p>';

}

["day-filter", "meal-filter"].forEach(id =>

  document.getElementById(id).addEventListener("change", renderMenu)

);

document.getElementById("menu-search").addEventListener("input", renderMenu);

 

// Ratings

function renderRatings() {

  document.getElementById("ratings-list").innerHTML = store.menu.map(d => `

    <div class="dish-card">

      <h4>${escapeHTML(d.day)} · ${escapeHTML(d.meal)}</h4>

      <p class="meal-items">${escapeHTML(d.name)}</p>

      <p>Average: ⭐ ${getAvgRating(d.ratings)} ${d.ratings?.length ? `(${d.ratings.length} ratings)` : "(not rated yet)"}</p>

      <div style="margin-top:0.5rem;">

        ${[1, 2, 3, 4, 5].map(star => `

          <button class="star-btn" onclick="rateDish(${Number(d.id)}, ${star})" aria-label="Rate ${star} stars">${star}★</button>

        `).join("")}

      </div>

    </div>

  `).join("");

}

window.rateDish = function (id, star) {

  const dish = store.menu.find(d => d.id === id);

  if (dish) {

    dish.ratings = dish.ratings || [];

    dish.ratings.push(star);

    saveStore();

    renderAll();

  }

};

 

// Poll

function renderPoll() {

  const p = store.poll;

  const totalVotes = p.options.reduce((sum, o) => sum + o.votes, 0);

  document.getElementById("poll-container").innerHTML = `

    <p><strong>${escapeHTML(p.question)}</strong></p>

    ${p.options.map(o => {

      const pct = totalVotes ? Math.round((o.votes / totalVotes) * 100) : 0;

      return `

        <div style="margin-top:0.6rem;">

          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">

            <span>${escapeHTML(o.label)}</span>

            ${!p.voted ? `<button class="action-btn" onclick="votePoll(${Number(o.id)})">Vote</button>` : `<span>${o.votes} votes (${pct}%)</span>`}

          </div>

          <div class="poll-bar"><div class="poll-fill" style="width:${pct}%">${pct}%</div></div>

        </div>`;

    }).join("")}

  `;

}

window.votePoll = function (optionId) {

  if (store.poll.voted) return;

  const opt = store.poll.options.find(o => o.id === optionId);

  if (opt) {

    opt.votes++;

    store.poll.voted = true;

    saveStore();

    renderAll();

  }

};

 

// Anonymous feedback

document.getElementById("feedback-form").addEventListener("submit", e => {

  e.preventDefault();

  const category = document.getElementById("fb-category").value;

  const feedbackText = document.getElementById("fb-text").value.trim();

  if (!feedbackText) return;

  store.feedback.unshift({ id: Date.now(), category, text: feedbackText, status: "Pending" });

  saveStore();

  e.target.reset();

  renderAll();

});

function renderFeedback() {

  document.getElementById("feedback-board").innerHTML = store.feedback.map(f => `

    <div class="feedback-item">

      <span class="badge">${escapeHTML(f.category)}</span>

      <span class="badge">${escapeHTML(f.status)}</span>

      <p style="margin-top:0.3rem;">${escapeHTML(f.text)}</p>

    </div>

  `).join("");

}

 

// Admin demo login

let isAdmin = false;

document.getElementById("admin-login-form").addEventListener("submit", e => {

  e.preventDefault();

  const username = document.getElementById("admin-user").value;

  const password = document.getElementById("admin-pass").value;

  if (username === "admin" && password === "1234") {

    isAdmin = true;

    document.getElementById("admin-login-box").style.display = "none";

    document.getElementById("admin-dashboard").style.display = "block";

    renderAdmin();

  } else {

    alert("Invalid credentials! Use admin / 1234");

  }

});

document.getElementById("admin-logout").addEventListener("click", () => {

  isAdmin = false;

  document.getElementById("admin-login-box").style.display = "block";

  document.getElementById("admin-dashboard").style.display = "none";

});

 

// Admin menu management

document.getElementById("add-dish-form").addEventListener("submit", e => {

  e.preventDefault();

  const newDish = {

    id: Date.now(),

    name: document.getElementById("dish-name").value.trim(),

    day: document.getElementById("dish-day").value,

    meal: document.getElementById("dish-meal").value,

    category: document.getElementById("dish-category").value,

    special: document.getElementById("dish-special").checked,

    ratings: []

  };

  if (!newDish.name) return;

  store.menu.push(newDish);

  saveStore();

  e.target.reset();

  renderAll();

});

 

// Let the admin mark an existing weekly-menu item as a special dish.

window.toggleDishSpecial = function (id) {

  const dish = store.menu.find(d => d.id === id);

  if (!dish) return;

  dish.special = !dish.special;

  saveStore();

  renderAll();

};

 

window.deleteDish = function (id) {

  store.menu = store.menu.filter(d => d.id !== id);

  saveStore();

  renderAll();

};

window.updateFeedbackStatus = function (id, status) {

  const fb = store.feedback.find(f => f.id === id);

  if (fb) {

    fb.status = status;

    saveStore();

    renderAll();

  }

};

 

function renderAdmin() {

  if (!isAdmin) return;

  const totalDishes = store.menu.length;

  const totalFb = store.feedback.length;

  const pendingFb = store.feedback.filter(f => f.status === "Pending").length;

  const resolvedFb = store.feedback.filter(f => f.status === "Resolved").length;

 

  document.getElementById("admin-stats").innerHTML = `

    <div class="stat-box"><h3>${totalDishes}</h3><p>Menu Entries</p></div>

    <div class="stat-box"><h3>${totalFb}</h3><p>Total Feedback</p></div>

    <div class="stat-box"><h3>${pendingFb}</h3><p>Pending</p></div>

    <div class="stat-box"><h3>${resolvedFb}</h3><p>Resolved</p></div>

  `;

  document.getElementById("admin-menu-list").innerHTML = store.menu.map(d => `

    <div class="feedback-item" style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">

      <span>

        <strong>${escapeHTML(d.day)} · ${escapeHTML(d.meal)}</strong><br>

        ${escapeHTML(d.name)}

        ${d.special ? '<br><span class="badge special">⭐ Special</span>' : ""}

      </span>

      <span style="display:flex; gap:0.5rem; flex-wrap:wrap;">

        <button class="action-btn" onclick="toggleDishSpecial(${Number(d.id)})">${d.special ? "Remove special" : "Mark special"}</button>

        <button class="delete-btn" onclick="deleteDish(${Number(d.id)})">Delete</button>

      </span>

    </div>

  `).join("");

  document.getElementById("admin-feedback-list").innerHTML = store.feedback.map(f => `

    <div class="feedback-item" style="display:flex; justify-content:space-between; align-items:center; gap:1rem;">

      <div><span class="badge">${escapeHTML(f.category)}</span><p>${escapeHTML(f.text)}</p></div>

      <select onchange="updateFeedbackStatus(${Number(f.id)}, this.value)">

        <option ${f.status === "Pending" ? "selected" : ""}>Pending</option>

        <option ${f.status === "Reviewed" ? "selected" : ""}>Reviewed</option>

        <option ${f.status === "Resolved" ? "selected" : ""}>Resolved</option>

      </select>

    </div>

  `).join("");

}

 

function renderAll() {

  renderHome();

  renderMenu();

  renderRatings();

  renderPoll();

  renderFeedback();

  renderAdmin();

}

saveStore();

renderAll();
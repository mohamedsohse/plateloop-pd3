// Author: Mohamed Hussien Hassan Mohamed | ID: 19005030

function makeFoodSvg(bgColor, emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160">
    <rect width="240" height="160" rx="16" fill="${bgColor}"/>
    <text x="120" y="96" font-size="56" text-anchor="middle">${emoji}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const MEALS = [
  { id: 1, name: "Classic Burger", category: "Burgers", price: 190, img: makeFoodSvg("#fde68a", "🍔") },
  { id: 2, name: "Margherita Pizza", category: "Pizzas", price: 130, img: makeFoodSvg("#fed7aa", "🍕") },
  { id: 3, name: "Ceaser Salad", category: "Salads", price: 150, img: makeFoodSvg("#bbf7d0", "🥗") },
  { id: 4, name: "Chicken Burger", category: "Burgers", price: 170, img: makeFoodSvg("#fecaca", "🍔") },
  { id: 5, name: "Fried Rice", category: "Rice", price: 120, img: makeFoodSvg("#fef08a", "🍚") },
  { id: 6, name: "White Pasta", category: "Pasta", price: 160, img: makeFoodSvg("#e5e7eb", "🍝") }
];

const CART_KEY = "plateloop_cart_v1";

function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }
  const initial = [
    { id: 4, qty: 2 },
    { id: 1, qty: 1 }
  ];
  localStorage.setItem(CART_KEY, JSON.stringify(initial));
  return initial;
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  refreshBadges();
}

function refreshBadges() {
  const cart = loadCart();
  const count = cart.reduce((acc, item) => acc + item.qty, 0);
  document.querySelectorAll(".cart-count-badge").forEach((el) => {
    el.textContent = count;
  });
}

let toastTimer = null;
function showToast(text) {
  const toast = document.querySelector("#toast-msg");
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 1600);
}

function addMealToCart(mealId) {
  const cart = loadCart();
  const found = cart.find((item) => item.id === mealId);
  if (found) {
    found.qty += 1;
  } else {
    cart.push({ id: mealId, qty: 1 });
  }
  saveCart(cart);
  const meal = MEALS.find((m) => m.id === mealId);
  if (meal) {
    showToast(`Added ${meal.name}`);
  }
}

const pageType = document.body.dataset.page;

// HOMEPAGE
if (pageType === "home") {
  const grid = document.querySelector("#home-meals-grid");
  MEALS.forEach((meal) => {
    const card = document.createElement("article");
    card.className = "grid-card";
    card.innerHTML = `
      <img src="${meal.img}" alt="${meal.name}">
      <h3>${meal.name}</h3>
      <div class="grid-price">${meal.price} EGP</div>
      <button type="button" class="btn-accent" data-add-id="${meal.id}">Add</button>
    `;
    grid.appendChild(card);
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-add-id]");
    if (!btn) return;
    addMealToCart(Number(btn.dataset.addId));
  });

  const searchForm = document.querySelector("#home-search-form");
  const searchInput = document.querySelector("#home-search-input");
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    window.location.href = `search.html?q=${encodeURIComponent(q)}`;
  });

  // Live API (TheMealDB - Lab 10)
  const specialImg = document.querySelector("#special-img");
  const specialTitle = document.querySelector("#special-title");
  const specialMeta = document.querySelector("#special-meta");
  const specialBtn = document.querySelector("#special-btn");

  specialImg.src = makeFoodSvg("#ffedd5", "🍽️");

  async function loadRandomMeal() {
    specialTitle.textContent = "Loading special...";
    try {
      const response = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
      const data = await response.json();
      const dish = data.meals[0];
      specialTitle.textContent = dish.strMeal;
      specialMeta.textContent = `${dish.strCategory} • ${dish.strArea}`;
      specialImg.src = dish.strMealThumb;
    } catch (err) {
      specialTitle.textContent = "Daily House Special";
      specialMeta.textContent = "Available in kitchen";
      specialImg.src = makeFoodSvg("#ffedd5", "🍽️");
    }
  }

  loadRandomMeal();
  specialBtn.addEventListener("click", loadRandomMeal);
}

// SEARCH & FILTER PAGE
if (pageType === "search") {
  const input = document.querySelector("#search-page-input");
  const searchBtn = document.querySelector("#search-page-btn");
  const clearBtn = document.querySelector("#search-clear-btn");
  const pillsBox = document.querySelector("#category-bar");
  const countEl = document.querySelector("#search-count");
  const listEl = document.querySelector("#search-results");

  let activeCategory = "All";

  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) {
    input.value = params.get("q");
  }

  function renderResults() {
    const query = input.value.trim().toLowerCase();
    const matches = MEALS.filter((meal) => {
      const catOk = activeCategory === "All" || meal.category === activeCategory;
      const textOk =
        meal.name.toLowerCase().includes(query) ||
        meal.category.toLowerCase().includes(query);
      return catOk && textOk;
    });

    countEl.textContent = `${matches.length} ${matches.length === 1 ? "meal" : "meals"} found`;
    listEl.innerHTML = "";

    if (matches.length === 0) {
      listEl.innerHTML = `<div class="empty-msg">No meals found. Try another keyword or press Clear.</div>`;
      return;
    }

    matches.forEach((meal) => {
      const item = document.createElement("article");
      item.className = "row-card";
      item.innerHTML = `
        <img src="${meal.img}" alt="${meal.name}">
        <div class="row-info">
          <h3>${meal.name}</h3>
          <div class="row-cat">${meal.category}</div>
          <div class="row-price">${meal.price} EGP</div>
        </div>
        <button type="button" class="btn-accent" data-add-id="${meal.id}">Add</button>
      `;
      listEl.appendChild(item);
    });
  }

  pillsBox.addEventListener("click", (e) => {
    const pill = e.target.closest(".pill-btn");
    if (!pill) return;
    document.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
    pill.classList.add("active");
    activeCategory = pill.dataset.category;
    renderResults();
  });

  input.addEventListener("input", renderResults);
  searchBtn.addEventListener("click", renderResults);

  clearBtn.addEventListener("click", () => {
    input.value = "";
    activeCategory = "All";
    document.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
    document.querySelector('.pill-btn[data-category="All"]').classList.add("active");
    renderResults();
  });

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-add-id]");
    if (!btn) return;
    addMealToCart(Number(btn.dataset.addId));
  });

  renderResults();
}

// CART PAGE
if (pageType === "cart") {
  const listEl = document.querySelector("#cart-list");
  const countLabel = document.querySelector("#cart-count-label");
  const totalEl = document.querySelector("#cart-total");
  const checkoutBtn = document.querySelector("#checkout-btn");

  function renderCartPage() {
    const cart = loadCart();
    listEl.innerHTML = "";

    const totalQty = cart.reduce((sum, entry) => sum + entry.qty, 0);
    countLabel.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"}`;

    if (cart.length === 0) {
      listEl.innerHTML = `<div class="empty-msg">Your cart is empty.</div>`;
      totalEl.textContent = "0 EGP";
      return;
    }

    let totalEgp = 0;

    cart.forEach((entry) => {
      const meal = MEALS.find((m) => m.id === entry.id);
      if (!meal) return;

      const sub = meal.price * entry.qty;
      totalEgp += sub;

      const row = document.createElement("article");
      row.className = "row-card";
      row.innerHTML = `
        <img src="${meal.img}" alt="${meal.name}">
        <div class="row-info">
          <h3>${meal.name}</h3>
          <div class="row-cat">${meal.price} EGP each</div>
        </div>
        <div class="cart-side">
          <div class="subtotal-text">${sub} EGP</div>
          <div class="qty-box">
            <button type="button" class="qty-btn btn-minus" data-op="minus" data-id="${meal.id}">&minus;</button>
            <span class="qty-num">${entry.qty}</span>
            <button type="button" class="qty-btn btn-plus" data-op="plus" data-id="${meal.id}">+</button>
          </div>
        </div>
      `;
      listEl.appendChild(row);
    });

    totalEl.textContent = `${totalEgp} EGP`;
  }

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-op]");
    if (!btn) return;

    const mealId = Number(btn.dataset.id);
    const op = btn.dataset.op;
    let cart = loadCart();
    const entry = cart.find((c) => c.id === mealId);
    if (!entry) return;

    if (op === "plus") {
      entry.qty += 1;
    } else if (op === "minus") {
      entry.qty -= 1;
      if (entry.qty <= 0) {
        cart = cart.filter((c) => c.id !== mealId);
      }
    }

    saveCart(cart);
    renderCartPage();
  });

  checkoutBtn.addEventListener("click", () => {
    const cart = loadCart();
    if (cart.length === 0) {
      showToast("Cart is already empty");
      return;
    }
    localStorage.setItem(CART_KEY, JSON.stringify([]));
    refreshBadges();
    renderCartPage();
    showToast("Order placed!");
  });

  renderCartPage();
}

refreshBadges();
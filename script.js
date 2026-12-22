const products = [
  { id: "buds-pro", name: "Air Pro wireless earbuds with charging case", category: "Electronics", price: 185, stock: true, badge: "Popular", image: "photo-1606220945770-b5b6c2c55bf1" },
  { id: "crossbody", name: "Everyday mini crossbody bag", category: "Fashion", price: 149, stock: true, badge: "New find", image: "photo-1548036328-c9fa89d128fa" },
  { id: "desk-lamp", name: "Minimal LED desk lamp with touch control", category: "Home & Living", price: 220, stock: true, badge: "Bestseller", image: "photo-1507473885765-e6ed057f782c" },
  { id: "smart-watch", name: "Active smart watch, 1.9-inch display", category: "Electronics", price: 329, stock: true, badge: "Popular", image: "photo-1523275335684-37898b6baf30" },
  { id: "sneakers", name: "Everyday comfort sneakers", category: "Fashion", price: 275, stock: false, badge: "Just added", image: "photo-1542291026-7eec264c27ff" },
  { id: "bottle", name: "Insulated stainless steel travel bottle", category: "Home & Living", price: 95, stock: true, badge: "", image: "photo-1602143407151-7111542de6e8" },
  { id: "headphones", name: "Studio wireless headphones", category: "Electronics", price: 399, stock: true, badge: "Popular", image: "photo-1505740420928-5e560c06d30e" },
  { id: "sunglasses", name: "Retro acetate sunglasses", category: "Accessories", price: 125, stock: true, badge: "New find", image: "photo-1511499767150-a48a237f0083" },
  { id: "backpack", name: "Lightweight city backpack", category: "Accessories", price: 210, stock: true, badge: "", image: "photo-1553062407-98eeb64c6a62" }
];

const categories = ["All categories", "Electronics", "Fashion", "Home & Living", "Accessories"];
const state = { search: "", category: "All categories", minPrice: "", maxPrice: "", inStock: false, sort: "featured" };
const cart = new Map();
const saved = new Set();
const grid = document.querySelector("#product-grid");
const count = document.querySelector("#product-count");
const categoryList = document.querySelector("#category-list");
const categoryStrip = document.querySelector("#category-strip");
const activeFilters = document.querySelector("#active-filters");
const emptyState = document.querySelector("#empty-state");
let toastTimer;

const imageUrl = (id, width = 600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
const money = (amount) => `MAD ${amount.toLocaleString("en-US")}`;

function renderCategories() {
  const counts = Object.fromEntries(categories.slice(1).map((category) => [category, products.filter((product) => product.category === category).length]));
  categoryList.innerHTML = categories.map((category) => {
    const total = category === "All categories" ? products.length : counts[category];
    return `<button type="button" class="category-option ${state.category === category ? "is-active" : ""}" data-category="${category}"><span>${category}</span><span>${total}</span></button>`;
  }).join("");
  categoryStrip.innerHTML = categories.map((category) => `<button type="button" class="category-pill ${state.category === category ? "is-active" : ""}" data-category="${category}">${category}</button>`).join("");
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      render();
    });
  });
}

function getVisibleProducts() {
  const query = state.search.trim().toLowerCase();
  let visible = products.filter((product) => {
    const matchesSearch = !query || `${product.name} ${product.category}`.toLowerCase().includes(query);
    const matchesCategory = state.category === "All categories" || product.category === state.category;
    const matchesMin = state.minPrice === "" || product.price >= Number(state.minPrice);
    const matchesMax = state.maxPrice === "" || product.price <= Number(state.maxPrice);
    return matchesSearch && matchesCategory && matchesMin && matchesMax && (!state.inStock || product.stock);
  });
  if (state.sort === "price-asc") visible = [...visible].sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") visible = [...visible].sort((a, b) => b.price - a.price);
  if (state.sort === "name") visible = [...visible].sort((a, b) => a.name.localeCompare(b.name));
  return visible;
}

function renderProducts() {
  const visible = getVisibleProducts();
  count.textContent = visible.length;
  document.querySelector("#results-title").textContent = state.category === "All categories" ? "All products" : state.category;
  document.querySelector("#results-summary").textContent = state.search ? `Showing results for “${state.search}”` : "Products ready for your sourcing shortlist.";
  grid.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${imageUrl(product.image)}" alt="${product.name}" loading="lazy" />
        ${product.badge ? `<span class="product-badge ${product.badge === "New find" || product.badge === "Just added" ? "badge-new" : ""}">${product.badge}</span>` : ""}
        <button class="save-button ${saved.has(product.id) ? "is-saved" : ""}" type="button" data-save="${product.id}" aria-label="${saved.has(product.id) ? "Remove from" : "Add to"} favorites"><span aria-hidden="true">${saved.has(product.id) ? "♥" : "♡"}</span></button>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h4 class="product-name">${product.name}</h4>
        <div class="product-meta">
          <span class="product-price">${money(product.price)}<small> / unit</small></span>
          <span class="product-availability"><i class="availability-dot ${product.stock ? "" : "out"}"></i>${product.stock ? "Available" : "Ask to order"}</span>
        </div>
        <div class="product-actions">
          <button class="add-button" type="button" data-add="${product.id}">${cart.has(product.id) ? `Added · ${cart.get(product.id)}` : "Add to cart"}</button>
          <a class="quote-button" href="https://wa.me/8615986604623?text=${encodeURIComponent(`Hello CHAD MED, I'd like a quote for: ${product.name}`)}" target="_blank" rel="noreferrer" aria-label="Ask about ${product.name}">↗</a>
        </div>
      </div>
    </article>
  `).join("");
  renderActiveFilters();
}

function renderActiveFilters() {
  const chips = [];
  if (state.search) chips.push(["search", `Search: ${state.search}`]);
  if (state.category !== "All categories") chips.push(["category", state.category]);
  if (state.minPrice !== "" || state.maxPrice !== "") chips.push(["price", `${state.minPrice || "0"} – ${state.maxPrice || "Any"} MAD`]);
  if (state.inStock) chips.push(["stock", "In stock"]);
  activeFilters.innerHTML = chips.map(([key, text]) => `<span class="filter-chip">${text}<button type="button" data-remove="${key}" aria-label="Remove ${text} filter">×</button></span>`).join("");
  activeFilters.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => clearFilter(button.dataset.remove)));
}

function render() {
  renderCategories();
  renderProducts();
}

function clearFilter(key) {
  if (key === "search") {
    state.search = "";
    document.querySelector("#search-input").value = "";
    document.querySelector(".clear-search").hidden = true;
  }
  if (key === "category") state.category = "All categories";
  if (key === "price") {
    state.minPrice = "";
    state.maxPrice = "";
    document.querySelector("#min-price").value = "";
    document.querySelector("#max-price").value = "";
  }
  if (key === "stock") {
    state.inStock = false;
    document.querySelector("#in-stock").checked = false;
  }
  render();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

function updateCart() {
  const quantity = [...cart.values()].reduce((sum, value) => sum + value, 0);
  document.querySelector(".cart-count").textContent = quantity;
  document.querySelector(".cart-count").setAttribute("aria-label", `${quantity} items in cart`);
  document.querySelector("#drawer-count").textContent = `(${quantity})`;
  const items = [...cart.entries()];
  const total = items.reduce((sum, [id, amount]) => sum + products.find((product) => product.id === id).price * amount, 0);
  document.querySelector("#cart-subtotal").textContent = money(total);
  document.querySelector("#cart-empty").hidden = items.length > 0;
  document.querySelector("#drawer-footer").hidden = items.length === 0;
  document.querySelector("#cart-items").innerHTML = items.map(([id, amount]) => {
    const product = products.find((item) => item.id === id);
    return `<article class="cart-row"><img src="${imageUrl(product.image, 120)}" alt="" /><div><h3>${product.name}</h3><p>${money(product.price)}</p><div class="quantity-control"><button type="button" data-quantity="${id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${amount}</span><button type="button" data-quantity="${id}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" type="button" data-remove-item="${id}" aria-label="Remove ${product.name}">×</button></article>`;
  }).join("");
  document.querySelector("#checkout-link").href = `https://wa.me/8615986604623?text=${encodeURIComponent(`Hello CHAD MED, I'd like a quote for these products: ${items.map(([id, amount]) => `${products.find((product) => product.id === id).name} (x${amount})`).join(", ")}. Estimated subtotal: ${money(total)}.`)}`;
  document.querySelectorAll("[data-quantity]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.quantity;
    const next = cart.get(id) + Number(button.dataset.change);
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    updateCart();
    renderProducts();
  }));
  document.querySelectorAll("[data-remove-item]").forEach((button) => button.addEventListener("click", () => {
    cart.delete(button.dataset.removeItem);
    updateCart();
    renderProducts();
  }));
}

function openCart() {
  document.querySelector("#cart-drawer").classList.add("is-open");
  document.querySelector("#cart-drawer").setAttribute("aria-hidden", "false");
  document.querySelector("#drawer-backdrop").classList.add("is-open");
  document.body.classList.add("cart-open");
  document.querySelector(".drawer-close").focus();
}

function closeCart() {
  document.querySelector("#cart-drawer").classList.remove("is-open");
  document.querySelector("#cart-drawer").setAttribute("aria-hidden", "true");
  document.querySelector("#drawer-backdrop").classList.remove("is-open");
  document.body.classList.remove("cart-open");
  document.querySelector(".cart-button").focus();
}

function resetFilters() {
  state.search = "";
  state.category = "All categories";
  state.minPrice = "";
  state.maxPrice = "";
  state.inStock = false;
  state.sort = "featured";
  document.querySelector("#search-input").value = "";
  document.querySelector(".clear-search").hidden = true;
  document.querySelector("#min-price").value = "";
  document.querySelector("#max-price").value = "";
  document.querySelector("#in-stock").checked = false;
  document.querySelector("#sort-select").value = "featured";
  render();
}

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.search = document.querySelector("#search-input").value.trim();
  render();
});
document.querySelector("#search-input").addEventListener("input", (event) => {
  document.querySelector(".clear-search").hidden = event.target.value.length === 0;
});
document.querySelector(".clear-search").addEventListener("click", () => {
  document.querySelector("#search-input").value = "";
  state.search = "";
  document.querySelector(".clear-search").hidden = true;
  render();
});
document.querySelector("#apply-price").addEventListener("click", () => {
  const min = document.querySelector("#min-price").value;
  const max = document.querySelector("#max-price").value;
  if ((min && Number(min) < 0) || (max && Number(max) < 0)) {
    showToast("Price must be zero or more.");
    return;
  }
  if (min && max && Number(min) > Number(max)) {
    showToast("The minimum price must be lower than the maximum.");
    return;
  }
  state.minPrice = min;
  state.maxPrice = max;
  render();
});
document.querySelector("#in-stock").addEventListener("change", (event) => {
  state.inStock = event.target.checked;
  render();
});
document.querySelector("#sort-select").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});
document.querySelector("#reset-filters").addEventListener("click", resetFilters);
document.querySelector("#empty-reset").addEventListener("click", resetFilters);
document.querySelector("#product-grid").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const saveButton = event.target.closest("[data-save]");
  if (addButton) {
    const product = products.find((item) => item.id === addButton.dataset.add);
    cart.set(product.id, (cart.get(product.id) || 0) + 1);
    updateCart();
    renderProducts();
    showToast(`${product.name} added to your cart.`);
  }
  if (saveButton) {
    const id = saveButton.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    renderProducts();
    showToast(saved.has(id) ? "Saved to your favorites." : "Removed from your favorites.");
  }
});
document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
document.querySelector("#drawer-backdrop").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector("#cart-drawer").classList.contains("is-open")) closeCart();
});
document.querySelector(".menu-toggle").addEventListener("click", (event) => {
  const nav = document.querySelector(".main-nav");
  const isOpen = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
  event.currentTarget.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("is-open");
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
}));
document.querySelector("#photo-input").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) document.querySelector("#upload-message").textContent = `“${file.name}” is ready. Message us on WhatsApp to find a similar product.`;
});

render();
updateCart();

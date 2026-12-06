const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const categoryFilters = document.getElementById("categoryFilters");
const resetFilters = document.getElementById("resetFilters");
const pageSize = document.getElementById("pageSize");
const resultCount = document.getElementById("resultCount");
const resultsGrid = document.getElementById("resultsGrid");
const statusMessage = document.getElementById("statusMessage");
const pagination = document.getElementById("pagination");
const activeFilters = document.getElementById("activeFilters");

const state = { search: "", categories: [], page: 1, limit: 12, totalPages: 1, total: 0 };
let debounceTimer;
let activeController;

async function loadCategories() {
  try {
    const response = await fetch("/api/categories");
    if (!response.ok) throw new Error("Could not load categories");
    const data = await response.json();
    categoryFilters.innerHTML = data.categories.map(category => `
      <label class="category-option">
        <input type="checkbox" value="${escapeHtml(category)}" />
        <span>${escapeHtml(category)}</span>
      </label>`).join("");
    categoryFilters.querySelectorAll("input").forEach(input => {
      input.addEventListener("change", () => {
        state.categories = [...categoryFilters.querySelectorAll("input:checked")].map(el => el.value);
        state.page = 1;
        fetchProducts();
      });
    });
  } catch (error) {
    categoryFilters.innerHTML = '<span class="muted">Categories could not be loaded.</span>';
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showLoading() {
  statusMessage.textContent = "Searching the catalog…";
  statusMessage.className = "status-message";
  resultsGrid.innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton"></div>').join("");
  pagination.innerHTML = "";
}

async function fetchProducts() {
  if (activeController) activeController.abort();
  activeController = new AbortController();
  const controller = activeController;
  showLoading();
  const params = new URLSearchParams({
    search: state.search,
    category: state.categories.join(","),
    page: String(state.page),
    limit: String(state.limit)
  });

  try {
    const response = await fetch(`/api/products?${params}`, { signal: controller.signal });
    if (!response.ok) throw new Error("The server could not complete your search.");
    const data = await response.json();
    if (controller !== activeController) return;
    state.total = data.pagination.total;
    state.totalPages = data.pagination.totalPages;
    state.page = data.pagination.page;
    renderResults(data.results);
    renderPagination();
    renderActiveFilters();
    resultCount.textContent = state.total.toLocaleString();
    statusMessage.textContent = state.total
      ? `Showing ${(state.page - 1) * state.limit + 1}–${Math.min(state.page * state.limit, state.total)} of ${state.total} matching items`
      : "No matching items. Try a different search or remove a category filter.";
  } catch (error) {
    if (error.name === "AbortError") return;
    statusMessage.textContent = error.message || "Something went wrong. Please try again.";
    statusMessage.className = "status-message error";
    resultsGrid.innerHTML = "";
    pagination.innerHTML = "";
  }
}

function renderResults(items) {
  if (!items.length) {
    resultsGrid.innerHTML = '<div class="empty-state"><strong>No results found</strong>Try another keyword or reset your category filters.</div>';
    return;
  }
  resultsGrid.innerHTML = items.map(item => {
    const stockClass = item.stock.toLowerCase().replaceAll(" ", "-");
    return `<article class="product-card">
      <div class="card-top"><span class="category-tag">${escapeHtml(item.category)}</span><span class="item-id">${escapeHtml(item.id)}</span></div>
      <h3>${escapeHtml(item.name)}</h3>
      <div class="brand-name">by ${escapeHtml(item.brand)}</div>
      <p class="description">${escapeHtml(item.description)}</p>
      <div class="card-bottom"><span class="price">₹${Number(item.price).toLocaleString("en-IN")}</span><span class="stock ${stockClass}">${escapeHtml(item.stock)}</span></div>
      <div class="rating">★ ${Number(item.rating).toFixed(1)} / 5</div>
    </article>`;
  }).join("");
}

function renderPagination() {
  if (state.totalPages <= 1) { pagination.innerHTML = ""; return; }
  const pages = [];
  const start = Math.max(1, state.page - 2);
  const end = Math.min(state.totalPages, state.page + 2);
  for (let page = start; page <= end; page++) {
    pages.push(`<button class="page-btn ${page === state.page ? "active" : ""}" data-page="${page}" ${page === state.page ? 'aria-current="page"' : ""}>${page}</button>`);
  }
  pagination.innerHTML = `<button class="page-btn" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>←</button>${start > 1 ? '<span class="muted">…</span>' : ""}${pages.join("")}${end < state.totalPages ? '<span class="muted">…</span>' : ""}<button class="page-btn" data-page="${state.page + 1}" ${state.page === state.totalPages ? "disabled" : ""}>→</button>`;
  pagination.querySelectorAll("button[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      const nextPage = Number(button.dataset.page);
      if (nextPage < 1 || nextPage > state.totalPages || nextPage === state.page) return;
      state.page = nextPage;
      fetchProducts();
      document.querySelector(".results-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderActiveFilters() {
  const chips = [];
  if (state.search) chips.push(`<span class="filter-chip">Search: ${escapeHtml(state.search)}</span>`);
  state.categories.forEach(category => chips.push(`<span class="filter-chip">${escapeHtml(category)}</span>`));
  activeFilters.innerHTML = chips.join("");
}

searchInput.addEventListener("input", () => {
  state.search = searchInput.value.trim();
  clearSearch.hidden = !searchInput.value;
  state.page = 1;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchProducts, 350);
});
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  state.search = "";
  clearSearch.hidden = true;
  state.page = 1;
  fetchProducts();
  searchInput.focus();
});
resetFilters.addEventListener("click", () => {
  searchInput.value = "";
  state.search = "";
  state.categories = [];
  state.page = 1;
  clearSearch.hidden = true;
  categoryFilters.querySelectorAll("input").forEach(input => input.checked = false);
  fetchProducts();
});
pageSize.addEventListener("change", () => {
  state.limit = Number(pageSize.value);
  state.page = 1;
  fetchProducts();
});

loadCategories().then(fetchProducts);

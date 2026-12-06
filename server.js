require("dotenv").config();
const express = require("express");
const path = require("path");
const catalog = require("./data/catalog.json");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", catalogSize: catalog.length });
});

app.get("/api/categories", (_req, res) => {
  const categories = [...new Set(catalog.map(item => item.category))].sort();
  res.json({ categories });
});

// GET /api/products?search=java&category=Books,Electronics&page=1&limit=12
app.get("/api/products", (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase().slice(0, 100);
  const categoryParam = String(req.query.category || "").trim();
  const selectedCategories = categoryParam
    ? categoryParam.split(",").map(value => value.trim()).filter(Boolean)
    : [];
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));

  let filtered = catalog.filter(item => {
    const matchesSearch = !search || [
      item.name, item.brand, item.category, item.description, ...item.tags
    ].join(" ").toLowerCase().includes(search);
    const matchesCategory = selectedCategories.length === 0 ||
      selectedCategories.includes(item.category);
    return matchesSearch && matchesCategory;
  });

  filtered.sort((a, b) => a.name.localeCompare(b.name));
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  res.json({
    results: filtered.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
    appliedFilters: { search, categories: selectedCategories }
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Live Query Filter System running at http://localhost:${PORT}`);
});

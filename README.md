# Live Query Filter System

A responsive full-stack catalog search app built with HTML, CSS, JavaScript, Node.js, and Express.

## Features
- Debounced live search (350 ms) to reduce unnecessary API requests
- Multi-category checkbox filtering
- Backend API accepts `search`, `category`, `page`, and `limit`
- Pagination with page-size selection
- Loading skeletons, empty states, and error handling
- Responsive result cards
- 250 synthetic catalog records included in `data/catalog.json`

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the ZIP.
2. Open the `live-query-filter-system` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Run `npm install`.
5. Copy `.env.example` to `.env` (optional; default port is 3000).
6. Run `npm start`.
7. Open `http://localhost:3000`.

For automatic server restart during development, use `npm run dev`.

## API
- `GET /api/health` — server health and catalog size
- `GET /api/categories` — available categories
- `GET /api/products?search=wireless&category=Electronics,Home&page=1&limit=12`

The `category` parameter accepts comma-separated category names. Search checks product name, brand, category, description, and tags.

## Push to GitHub
Create an empty repository on GitHub first. Do not add a README from GitHub if you already have this project README.

In the VS Code terminal, run these commands one by one:

```bash
git init
git add .
git status
git commit -m "Initial commit - Live Query Filter System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/live-query-filter-system.git
git push -u origin main
```

Replace the remote URL with your actual GitHub repository URL. Before committing, check that `.env` and `node_modules` are not listed by `git status`.

## Deploy on Render
1. Push the project to GitHub.
2. Sign in to Render and choose **New + → Web Service**.
3. Connect the GitHub repository.
4. Configure:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance type: Free (if available)
5. Click **Create Web Service** and wait for deployment.
6. Open the generated `https://...onrender.com` URL and test search, categories, and pagination.

No database credentials are required for this task. The supplied synthetic catalog is served from the JSON file, so the app can be deployed without setting up Supabase.

## Suggested submission checklist
- [ ] Search updates after typing (with debounce)
- [ ] Multiple categories can be selected together
- [ ] Pagination and page-size selection work
- [ ] Empty search results show a helpful message
- [ ] Mobile layout works
- [ ] GitHub repository URL is public/accessible
- [ ] Live Render URL opens successfully

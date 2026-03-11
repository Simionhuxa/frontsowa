# 🦉 Sowa Frontend

Vue 3 + Vite frontend for the Sowa AI Academic Assistant. Provides a three-mode interface (Generate, Humanize, Check AI) with JWT auth, Google OAuth, history management, and a word-level AI detection heatmap.

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18 LTS or higher |
| npm | 9 or higher |
| Sowa backend | Running on port 8000 |

---

## Installation

```bash
cd frontend
npm install
```

---

## Running the development server

```bash
npm run dev
```

The app is served at http://localhost:5173. API calls to `/api/*` are proxied to `http://localhost:8000` by Vite — no CORS configuration needed during development.

---

## Building for production

```bash
npm run build       # outputs to dist/
npm run preview     # locally serve the production build
```

---

## Project structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── AppHeader.vue     # Top navigation bar with auth slot
│   │   ├── AuthButtons.vue   # Sign In / Sign Up buttons
│   │   ├── AuthModal.vue     # Login + registration modal with Google OAuth
│   │   ├── HistoryPage.vue   # Full-screen history browser with restore
│   │   ├── LandingPage.vue   # Public landing page with animated counters
│   │   ├── TextInput.vue     # Textarea with dynamic placeholder
│   │   └── UserMenu.vue      # Dropdown: history, deactivate, sign out
│   ├── services/
│   │   ├── api.js            # generateText, humanizeText, checkAI — all with JWT header
│   │   └── history.js        # saveHistory, fetchHistory, deleteHistoryItem
│   ├── assets/
│   │   └── main.css          # @import 'tailwindcss'
│   ├── App.vue               # Root: all view/auth/result state lives here
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Views and navigation

The app has three views managed by the `currentView` ref in `App.vue` — there is no router dependency.

| Value | Rendered component | Who can see it |
|---|---|---|
| `landing` | `LandingPage` | Public (unauthenticated) |
| `home` | Main tool UI | Authenticated users |
| `history` | `HistoryPage` | Authenticated users |

After login the app transitions directly to `home`. The landing page is shown again on logout.

---

## Authentication flow

1. User opens the app → `landing` view.
2. Sign In / Sign Up opens `AuthModal`.
3. On success, `onAuthSuccess` stores tokens in `localStorage` and switches to `home`.
4. On page reload, `onMounted` reads `access_token` from `localStorage` and calls `GET /api/auth/me` to restore the session.
5. Google OAuth: clicking "Continue with Google" redirects to `/api/auth/oauth/google`. The backend redirects back to the frontend with `?access_token=…&refresh_token=…` which `onMounted` picks up and strips from the URL.

---

## Operating modes

### Generate
- Input: topic or outline
- Controls: **Level** (Licencjat / Magister), **Target Score** (desired AI %)
- Output: generated text + final AI score + method used

### Humanize
- Input: any AI-generated text
- Controls: same as Generate
- Output: humanized text + before/after AI score + improvement delta

### Check AI
- Input: any text
- Controls: highlight **Threshold** slider (adjustable after results appear)
- Output: word-level heatmap with purple highlights + overall AI probability

---

## Key implementation details

**`api.js`** — every fetch call reads `localStorage.getItem('access_token')` and attaches `Authorization: Bearer <token>`. Without this header all text and history endpoints return 401.

**Heatmap rendering** — `highlightedText` is a computed property that maps the `heatmap` array returned by the backend into inline-styled `<span>` elements. The threshold is adjustable at `highlightThreshold` (default 0.3). The same rendering function is duplicated in `HistoryPage.vue` for the history detail view.

**History restore** — clicking "Restore to editor" in `HistoryPage` emits a `restore` event caught by `App.vue`, which repopulates `text`, `mode`, `result`, `aiCheckResult`, and `generationMetadata` then switches to `home`.

**Error banner** — a `errorBanner` ref drives a dismissible banner above the submit button. 503 responses from the backend show a specific "model overloaded" message with a retry hint.

---

## Configuration

The only file you typically need to edit is `vite.config.js`:

```js
// vite.config.js
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',  // change if backend runs elsewhere
        changeOrigin: true,
      },
    },
  },
})
```

For production the proxy is not used — the frontend is served as static files alongside (or behind a reverse proxy in front of) the backend. See [DEPLOYMENT.md](../DEPLOYMENT.md) for details.

---

## Troubleshooting

**401 Unauthorized on every request**  
`api.js` must attach the JWT. Ensure you are using the version that includes the `authHeaders()` helper. Check `localStorage` in DevTools → Application → Local Storage for the presence of `access_token`.

**Blank screen after `npm run build`**  
Check the `base` option in `vite.config.js` — it must match the path the app is served from (default `'/'`).

**`npm install` peer dependency errors**  
```bash
npm install --legacy-peer-deps
```

**API calls return network errors**  
Confirm the backend is running: `curl http://localhost:8000/api/health`. Check the proxy target in `vite.config.js`.

# Phase 1: Frontend

## Scope

Phase 1 delivers the complete PGNest frontend in `frontend/`. It has no backend, database or monitoring.

Everything interactive runs on frontend state:

| Feature | How it works in Phase 1 |
| --- | --- |
| Login and registration | Demo session stored in `localStorage` (`pgnest.session`). Passwords are not checked against a server. |
| Bookings | Saved to `localStorage` (`pgnest.demoBookings`) and shown in the tenant's booking history. |
| Rent payments | Simulated. Paid items are remembered in `pgnest.demoPaid`. No payment gateway. |
| Document upload | Files are previewed in the browser only. Nothing is uploaded. |
| Maintenance tickets | New tickets are saved in `pgnest.demoTickets`. |
| Compare list | Saved in `pgnest.compare` (max 3 PGs). |
| Owner and admin actions | Approvals, status changes and verifications update in-memory state for the session. |

To reset the demo, clear the site's `localStorage` in your browser.

## Routes

| Area | Routes |
| --- | --- |
| Public | `/`, `/pgs`, `/pgs/:id`, `/pgs/:id/availability`, `/compare`, `/book/:id`, `/about`, `/contact`, `/faq`, `*` (404) |
| Auth | `/login`, `/register` |
| Tenant | `/tenant`, `/tenant/room`, `/tenant/bookings`, `/tenant/payments`, `/tenant/documents`, `/tenant/maintenance`, `/tenant/notifications`, `/tenant/profile` |
| Owner | `/owner`, `/owner/properties`, `/owner/rooms`, `/owner/tenants`, `/owner/bookings`, `/owner/payments`, `/owner/maintenance`, `/owner/notifications` |
| Admin | `/admin`, `/admin/users`, `/admin/owner-verification`, `/admin/property-approvals`, `/admin/reports`, `/admin/audit` |

Dashboard routes are guarded by role. Signing in as one role and opening another role's dashboard redirects you to your own.

## Architecture

```
Page / dashboard component
        │  useAsync(() => service.method(args))
        ▼
services/*.js      ← mock today: mockResponse(data, delay)
        │             Phase 2: apiRequest('/api/...')
        ▼
data/*.js          ← fictional seed data (removed in Phase 2)
```

- **`services/apiClient.js`**: `apiRequest()` is a `fetch` wrapper that reads `VITE_API_BASE_URL`. `mockResponse()` returns a cloned copy of the data after a short delay, so loading states behave as they will with a real API.
- **`components/ui/`**: design system (Button, Badge, Card, form fields, Modal or drawer, Tabs, DataTable, Pagination, StatCard and more).
- **`components/charts/`**: Recharts wrappers (area, bar, line, donut).
- **Routing**: every page is lazy-loaded, so each route ships as its own chunk.

## Connecting the backend (Phase 2)

1. Build the Express API in `backend/` with endpoints matching the comments in each service file.
2. Set `VITE_API_BASE_URL` in `frontend/.env`, or use the dev proxy commented in `vite.config.js`.
3. Replace each `mockResponse(...)` with an `apiRequest(...)` call.
4. Replace the demo session in `authService.js` with real token-based authentication.

## Deployment (Cloudflare Workers static assets)

`frontend/wrangler.jsonc` deploys the Vite build as a Worker named `pg-nest`. It serves `./dist` and uses `not_found_handling: "single-page-application"`, so deep links like `/tenant/payments` load `index.html`. No Worker script, bindings or secrets are needed.

```bash
cd frontend
npm ci
npm run build
npx wrangler login     # once per machine
npx wrangler deploy
```

Any other static host also needs an SPA fallback that sends unknown paths to `index.html`.

## Verification

Run these from `frontend/`:

```bash
npm install
npm run lint
npm run build
```

The same steps run in GitHub Actions (`.github/workflows/frontend-ci.yml`) on every push to `main` that touches `frontend/`.

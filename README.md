<div align="center">

# 🏠 PGNest

**Find, compare and book paying-guest (PG) accommodation, and run it once you live there.**

A rental platform with separate experiences for tenants, PG owners and platform admins.

![Phase](https://img.shields.io/badge/phase-1%20·%20frontend-0f766e)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Frontend CI](https://github.com/FutureSRE/pg-nest/actions/workflows/frontend-ci.yml/badge.svg)

</div>

---

## Status

**Phase 1 (this release): the complete frontend.** Every page and dashboard works in the browser using frontend state and realistic fictional sample data.

> [!NOTE]
> There is **no backend yet**. Login, bookings, rent payments and document uploads are demos. Nothing is sent to a server, and no real money moves. Demo changes are kept in your browser's `localStorage`.

## Features

### Public website
| Page | What it does |
| --- | --- |
| Home | Hero search, featured PGs, how it works, testimonials |
| Browse PGs | Search with filters for city, budget, gender, room type and amenities; sorting; URL-synced filters |
| PG details | Illustrated gallery, room options and pricing, amenities, house rules, nearby places, reviews, similar PGs |
| Compare PGs | Side-by-side comparison of up to 3 PGs |
| Room availability | Monthly calendar of bed availability |
| Booking | 3-step booking flow (stay details → your details → review and pay) with confirmation |
| Login and Register | Role-based sign-in with one-click demo accounts |
| About, Contact, FAQ | Company story, contact form, searchable FAQ |
| 404 | Custom not-found page |

### Tenant dashboard
Overview · My Room · Booking History · Rent Payments and Dues · Document Upload · Maintenance Tickets · Notifications · Profile

### Owner dashboard
Overview with occupancy and revenue analytics · My PGs · Rooms and Beds · Tenants · Bookings · Rent and Payment Tracking · Maintenance Tickets (board) · Notifications

### Admin dashboard
Overview · User Management · Owner Verification · Property Approvals · Reports and Statistics · Audit Activity

## Demo accounts

All demo accounts use the password **`demo1234`**. The login page also has one-click buttons for each.

| Role | Email |
| --- | --- |
| Tenant | `tenant@pgnest.demo` |
| Owner | `owner@pgnest.demo` |
| Admin | `admin@pgnest.demo` |

## Tech stack

| Layer | Phase 1 | Planned |
| --- | --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router, Recharts, Lucide icons | n/a |
| Backend | n/a | Node.js + Express REST API |
| Database | n/a | PostgreSQL |
| Infrastructure | GitHub Actions (lint and build) | Docker, monitoring and alerting |

## Getting started

Requirements: **Node.js 20.19+ or 22.12+** and npm.

```bash
git clone https://github.com/FutureSRE/pg-nest.git
cd pg-nest/frontend
npm install
npm run dev        # http://localhost:5173
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `frontend/dist` |
| `npm run preview` | Serve the production build on port 4173 |
| `npm run lint` | Run ESLint |

Optional configuration: copy `frontend/.env.example` to `frontend/.env`. Phase 1 needs no variables.

## Project structure

```
pg-nest/
├── frontend/               # Phase 1: React + Vite + Tailwind app
│   ├── public/
│   └── src/
│       ├── components/     # ui/ (design system), common/ (shared), charts/
│       ├── context/        # auth, compare list, toasts
│       ├── dashboards/     # tenant/, owner/, admin/
│       ├── data/           # fictional sample data
│       ├── hooks/
│       ├── layouts/        # public, auth and dashboard shells
│       ├── pages/          # public website pages
│       ├── services/       # API layer (mock today, real API in Phase 2)
│       └── styles/
├── backend/                # Phase 2: Node.js API (placeholder)
├── database/               # Phase 2: PostgreSQL schema (placeholder)
├── monitoring/             # later: observability and alerting (placeholder)
├── docker/                 # later: containers and Compose (placeholder)
├── docs/                   # project documentation
└── .github/workflows/      # CI
```

## Ready for the backend

Components never import sample data directly. They call async functions in `frontend/src/services/`, and each function notes the REST endpoint it will call in Phase 2 (for example `GET /api/pgs?city=…`). Connecting the backend means replacing the mock responses with `apiRequest()` calls and setting `VITE_API_BASE_URL`. The pages do not change.

See [docs/phase-1.md](docs/phase-1.md) for details.

## Roadmap

- [x] **Phase 1:** frontend for the public site and the tenant, owner and admin dashboards
- [ ] **Phase 2:** Node.js API, PostgreSQL, real authentication
- [ ] **Phase 3:** Docker setup, monitoring and alerting

---

<sub>All names, properties, prices and reviews in this project are fictional sample data.</sub>

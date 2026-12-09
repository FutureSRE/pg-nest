# Backend (Phase 2)

Not built yet. Phase 1 is the frontend only.

Planned stack: **Node.js + Express** REST API.

The frontend already calls everything through `frontend/src/services/*`. Each service function has a comment naming the endpoint it will call (for example `GET /api/pgs`, `POST /api/bookings`). Phase 2 swaps the mock responses for `apiRequest()` calls to this API.

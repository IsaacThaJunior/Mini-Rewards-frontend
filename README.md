# Nexus — Rewards Platform Frontend

React + Vite + Tailwind frontend for the Nexus rewards API.

## Stack

- **React 18** with React Router v6
- **React Query** for data fetching, caching, and mutations
- **Axios** with JWT interceptors
- **Tailwind CSS** for styling
- **react-hot-toast** for notifications
- **lucide-react** for icons
- **Vite** for dev server and bundling

## Setup

```bash
cp .env.example .env
# Edit .env and set VITE_API_URL to your backend

npm install
npm run dev
```

## Pages

### User
- `/login` — Login / Register
- `/dashboard` — Points + wallet balance, recent activity
- `/points` — Full points ledger (paginated)
- `/wallet` — Wallet balance + transaction history
- `/redemptions` — Redeem points + history
- `/keys` — Create/revoke API keys

### Admin (`role: admin | superadmin`)
- `/admin/users` — User list with search, click to view detail, award points, update roles
- `/admin/redemptions` — Redemptions queue, approve/reject

### Superadmin (`role: superadmin`)
- `/admin/stats` — System-wide stats dashboard
- `/admin/audit` — Filterable audit log viewer

## Architecture

```
src/
├── components/       # Reusable UI: Badge, StatCard, Modal, Pagination, Sidebar, etc.
├── context/          # AuthContext (user state, login/logout)
├── hooks/            # usePagination
├── lib/
│   ├── api.js        # Axios instance + all API call functions
│   └── utils.js      # fmtDate, fmtCents, fmtPoints, etc.
└── pages/            # One file per route
```

## API Configuration

All API calls go through `src/lib/api.js`. The axios instance:
- Reads `VITE_API_URL` from env
- Attaches `Authorization: Bearer <token>` from localStorage
- Redirects to `/login` on 401

# Nexus — Rewards & Loyalty Platform (Frontend For the Mini Rewards BackEnd)

React + Vite frontend for the Nexus rewards API. Supports three access levels — user, admin, and superadmin — each with a distinct UI shell.

## Stack

| | |
|---|---|
| **React 18** + React Router v6 | Routing and UI |
| **React Query v3** | Data fetching, caching, mutations |
| **Axios** | HTTP client with JWT interceptor |
| **Tailwind CSS** | Styling |
| **Vite** | Dev server and bundling |
| **react-hot-toast** | Toast notifications |
| **lucide-react** | Icons |
| **date-fns** | Date formatting |

## Setup

```bash
cp .env.example .env
# Set VITE_API_URL to your backend base URL (e.g. http://localhost:8080)

npm install
npm run dev
```

## Environment

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL — no trailing slash, no `/api/v1` suffix |

## Pages

### User (all authenticated users)
| Route | Description |
|---|---|
| `/login` | Login and registration tabs |
| `/dashboard` | Points balance, wallet balance (₦), recent activity |
| `/points` | Full paginated points ledger |
| `/wallet` | Wallet balance (₦) + paginated transaction history |
| `/redemptions` | Redeem points (min 1,000 / max 50,000) + history |
| `/keys` | Create and revoke API keys |

### Admin (`role: admin` or `superadmin`)

Admin pages load in a separate shell — amber header bar, dedicated sidebar — completely distinct from the user UI.

| Route | Description |
|---|---|
| `/admin/users` | Paginated user list with search; click any user to view points + wallet history, award points (with optional reference ID), change role, or deactivate |
| `/admin/redemptions` | Redemptions queue filtered by status; approve or reject pending requests |

### Superadmin (`role: superadmin`)
| Route | Description |
|---|---|
| `/admin/stats` | System-wide stats: total users, points issued/redeemed, wallet balance, pending redemptions |
| `/admin/audit` | Audit log viewer — filterable by user ID, action, and date range; click any row to see full event detail including actor name and metadata |

## Architecture

```
src/
├── components/
│   ├── AppLayout.jsx       # User shell (green accent, full sidebar)
│   ├── AdminLayout.jsx     # Admin shell (amber header + admin-only sidebar)
│   ├── Sidebar.jsx         # User nav — includes "Admin Console" entry for admins
│   ├── Badge.jsx           # Status/type/role badges
│   ├── Modal.jsx           # Reusable modal (Esc to close)
│   ├── Pagination.jsx      # Prev/next with X–Y of N display
│   ├── StatCard.jsx
│   ├── PageHeader.jsx
│   └── ProtectedRoute.jsx  # requireAdmin / requireSuperadmin guards
├── context/
│   ├── authContextDef.js   # createContext isolated here (stable across HMR)
│   └── AuthContext.jsx     # AuthProvider — login, register, logout,
│                           # pointsBalance, refreshPointsBalance,
│                           # refreshWalletBalance
├── hooks/
│   └── usePagination.js    # offset/limit state; toPage() converts to page/per_page
├── lib/
│   ├── api.js              # Axios instance + all API functions
│   └── utils.js            # fmtDate, fmtKobo, fmtPoints, extractList, LIMIT
└── pages/                  # One file per route
```

## API Layer

All calls go through `src/lib/api.js`.

**Interceptors**
- Request: attaches `Authorization: Bearer <token>` from `localStorage`
- Response 401: clears session, redirects to `/login`
- All errors: rejected as `Error` with a `.status` property so callers can check HTTP codes

**Pagination**
All paginated endpoints (user and admin) receive `page` and `per_page`. The `usePagination` hook tracks `offset`/`limit` internally; `toPage()` converts before the request is sent.

**Response envelope**
Every response follows `{ success, data, error, meta }`. The `extractList(res, key)` helper in `utils.js` unwraps the envelope regardless of whether `data` is an array, a named-key object, or a legacy flat response.

## Auth State

On login or register the response includes `points_balance`. This is stored in `localStorage` alongside the user object so balances are available immediately on page load without an extra request.

- `pointsBalance` — refreshed from `GET /points/balance` on app mount and after any redemption
- `user.wallet_balance` — refreshed from `GET /wallet/balance` on app mount and when visiting Dashboard or Wallet pages

## Currency

All monetary values from the API are in **kobo** (100 kobo = ₦1). The `fmtKobo(n)` utility handles conversion and formatting for display.

# ExpenseFlow

Personal expense and income tracker with monthly category budgets and financial analytics, built with the MERN stack.

ExpenseFlow stores monetary amounts in integer paise to prevent floating-point rounding drift, authenticates users with `HttpOnly` JWT cookies, scopes every query and mutation to the authenticated user, and presents responsive dashboards and charts across desktop and mobile viewports.

---

## Features

- **Authentication & sessions:** Register, log in, restore session via `/api/auth/me`, and log out using `HttpOnly` JWT cookies and `bcryptjs` (12 salt rounds).
- **Dashboard:** Monthly KPI summary cards (income, expenses, net balance with surplus/deficit status and savings rate, transaction count), income-vs-expense bar chart, and the latest 5 transactions for the selected month.
- **Transactions:** Create, edit, delete (with confirmation dialog), debounced description search, type/category/month filters, and server-side pagination.
- **Monthly budgets:** Create/update (upsert) and delete monthly spending limits by expense category, with progress bars and icon + text status cues at `< 80%` (**On track**), `>= 80%` (**Warning**), `100%` (**Limit reached**), and `> 100%` (**Over budget**). Lists unbudgeted expense categories with one-click budget creation.
- **Analytics:** Monthly category breakdown (donut chart + accessible table) toggled between expenses and income, plus multi-month trends (`3`, `6`, or `12` months) combining income bars, expense bars, and a net balance line with zero-filled months and negative-net reference line.
- **Accessibility & UX:** Keyboard skip link, associated form labels, `focus-visible` states, Escape-to-close modals with body scroll lock, loading skeletons, retryable error states, offline connection messages, and lazy-loaded route chunks.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios, Recharts, lucide-react, date-fns |
| Backend | Node.js, Express 5, Mongoose 9, MongoDB Atlas |
| Auth & Security | JWT (`HS256`) in `HttpOnly` cookie, `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| Testing | Jest 30, Supertest 7, `mongodb-memory-server` 12 |

---

## Architecture & data flow

```mermaid
flowchart LR
    U["Browser (React 19 + Vite)"] -->|"/api/* (cookies, Vite proxy in dev)"| A["Express 5 REST API"]
    A -->|"helmet · cors · cookie-parser · rate-limit"| M["Auth & Validation Middleware"]
    M -->|"userId-scoped queries & aggregations"| S["Controllers & Services"]
    S -->|"Mongoose 9 (integer paise, UTC dates)"| D[("MongoDB Atlas")]
```

- **Currency:** Values entered in the UI as rupees (up to 2 decimal places) are validated and stored as integer paise (`amountPaise`, `limitPaise`) on the backend and formatted in INR (`en-IN`) on the client.
- **Dates:** Transaction dates are parsed as UTC date-only values (`YYYY-MM-DDT00:00:00.000Z`), and monthly summaries, budgets, and trend windows use UTC month boundaries.

---

## Project structure

```text
expenseflow/
├── client/                     # React 19 + Vite 8 frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js          # Proxies /api -> http://localhost:5000 in dev
│   └── src/
│       ├── api/axios.js        # Shared Axios client with 401 session redirect
│       ├── components/         # Charts, forms, modals, filters, layout, MonthPicker
│       ├── context/            # AuthContext provider and useAuth hook
│       ├── hooks/              # useDashboard, useTransactions, useBudgets, useAnalytics, useDebounce
│       ├── pages/              # Login, Register, Dashboard, Transactions, Budgets, Analytics
│       └── utils/              # constants, INR/date formatting, error message helper
├── server/                     # Express 5 + Mongoose 9 backend
│   ├── .env.example
│   ├── app.js                  # Express middleware and route registration
│   ├── server.js               # Environment check, DB connect, HTTP listen
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/             # authMiddleware, errorMiddleware, validateRequest
│   ├── models/                 # User, Transaction, Budget
│   ├── routes/
│   ├── services/               # analyticsService, budgetService
│   ├── tests/                  # auth, transactions, budgets, budgetStatus, analytics, dateHelpers
│   ├── utils/
│   └── validators/
└── screenshots/                # Add demo-data screenshots before final showcase
```

---

## API summary

All protected routes require a valid `token` `HttpOnly` cookie and return data scoped to the authenticated user.

| Group | Method | Endpoint | Purpose |
|---|---|---|---|
| Health | `GET` | `/api/health` | Service health check |
| Auth | `POST` | `/api/auth/register` | Create account and set auth cookie (rate-limited) |
| Auth | `POST` | `/api/auth/login` | Authenticate and set auth cookie (rate-limited) |
| Auth | `POST` | `/api/auth/logout` | Clear auth cookie |
| Auth | `GET` | `/api/auth/me` | Return current authenticated user |
| Transactions | `POST` | `/api/transactions` | Create income or expense transaction |
| Transactions | `GET` | `/api/transactions` | List with `page`, `limit` (1–100), `type`, `category`, `month`, `search` |
| Transactions | `GET` | `/api/transactions/:id` | Fetch single owned transaction |
| Transactions | `PUT` | `/api/transactions/:id` | Update owned transaction |
| Transactions | `DELETE` | `/api/transactions/:id` | Delete owned transaction |
| Budgets | `PUT` | `/api/budgets` | Create or update budget for `(category, month)` |
| Budgets | `GET` | `/api/budgets` | List budgets (optional `month=YYYY-MM`) |
| Budgets | `GET` | `/api/budgets/status` | Spending progress, status thresholds, and unbudgeted categories |
| Budgets | `DELETE` | `/api/budgets/:id` | Delete owned budget |
| Analytics | `GET` | `/api/analytics/summary` | Monthly income, expenses, net balance, and counts |
| Analytics | `GET` | `/api/analytics/categories` | Category totals, counts, and share percentages (`type=expense|income`) |
| Analytics | `GET` | `/api/analytics/trends` | Zero-filled monthly series (`months=1..12`) |

---

## Local setup (Windows PowerShell)

### Prerequisites

- Node.js (LTS recommended) and npm
- A MongoDB Atlas cluster (or local MongoDB URI)

### 1. Configure environment variables

Copy `server/.env.example` to `server/.env` and fill in your values (never commit `server/.env`):

```powershell
Copy-Item .\server\.env.example .\server\.env
```

Required variables in `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/expenseflow?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
CLIENT_ORIGIN=http://localhost:5173
```

> If MongoDB Atlas rejects connections after changing Wi-Fi or VPN networks, add your current public IP under **Atlas → Security → Network Access**.

### 2. Install dependencies

```powershell
cd server
npm install

cd ..\client
npm install
```

### 3. Run the application

Open two PowerShell terminals:

**Backend (`http://localhost:5000`):**

```powershell
cd server
npm run dev
```

**Frontend (`http://localhost:5173`):**

```powershell
cd client
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000` in development.

---

## Testing, lint, and build

**Backend test suite (uses `mongodb-memory-server` — no Atlas connection required):**

```powershell
cd server
npm test
```

**Frontend lint and production build:**

```powershell
cd client
npm run lint
npm run build
```

Latest verified results in this repository:
- Backend `npm test`: **6 suites passed, 60 tests passed**
- Frontend `npm run lint`: **0 errors, 0 warnings**
- Frontend `npm run build`: **passed** (entry chunk `336.95 kB`, gzip `109.05 kB`; routes code-split)

---

## Security & production deployment

### Security controls in place

- Passwords hashed with `bcryptjs` (12 rounds); password field is `select: false` and stripped in `toJSON`.
- JWT signed and verified explicitly with `HS256` and stored in an `HttpOnly`, `SameSite=Lax`, `path=/` cookie (`secure: true` when `NODE_ENV=production`).
- No tokens or credentials are stored in `localStorage`, `sessionStorage`, or readable cookies.
- Request validation via `express-validator`, rate limiting on `/api/auth/register` and `/api/auth/login` (`20` requests / `15 min`), `helmet` headers, `10kb` JSON body limit, and escaped regex search input.
- Every database query and mutation filters by `req.user._id`.

### Recommended deployment topology

> **Deployment status:** Not yet deployed. Add and verify the live HTTPS URL here after completing deployment.

1. **Backend (e.g., Render or Railway):**
   - Root directory: `server`
   - Start command: `npm start`
   - Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`
   - Configure MongoDB Atlas Network Access for the backend host.
2. **Frontend (e.g., Vercel):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
3. **Cookie & CORS topology:**
   - **Recommended (same-site proxy):** Configure a rewrite rule on the frontend host so `/api/*` proxies to the backend service. This keeps the `token` cookie first-party so `SameSite=Lax; Secure; HttpOnly` works reliably without loosening CSRF protection.
   - **Alternative (separate domains):** Cross-site cookies require `SameSite=None; Secure`, exact credentialed CORS (`CLIENT_ORIGIN`), HTTPS on both origins, and an explicit CSRF mitigation review before switching cookie settings.
4. **Post-deploy verification:** Test registration, login, session persistence on hard refresh, transaction CRUD/filters/pagination, budgets (80%/100%/exceeded), analytics charts, and logout over the live HTTPS URL.

---

## Screenshots

The `screenshots/` directory is currently empty. Add screenshots using demo/dummy data only (never include real financial records, tokens, or personal emails).

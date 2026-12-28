# ExpenseFlow

A full-stack personal finance tracker for managing income, expenses, monthly budgets, and spending analytics.

<p align="left">
  <a href="https://expenseflow-eight-steel.vercel.app"><strong>Live application</strong></a>
  ·
  <a href="https://github.com/gauri-sharma9/expenseflow"><strong>Source code</strong></a>
  ·
  <a href="https://expenseflow-api-3129.onrender.com/api/health"><strong>API health</strong></a>
</p>

ExpenseFlow is built with the MERN stack. It provides a responsive dashboard, transaction management, monthly category budgets, and analytics. The backend stores monetary values as integer paise to avoid floating-point rounding errors, uses JWT authentication in HttpOnly cookies, and scopes database operations to the authenticated user.

---

## Screenshots

<!-- Add sanitized screenshots using the paths below. Use demo data only. -->
| Dashboard | Transactions |
|---|---|
| ![ExpenseFlow dashboard](screenshots/dashboard.png) | ![ExpenseFlow transactions](screenshots/transactions.png) |

| Budgets | Analytics |
|---|---|
| ![ExpenseFlow budgets](screenshots/budgets.png) | ![ExpenseFlow analytics](screenshots/analytics.png) |

If these screenshots are not yet in the repository, add them to `screenshots/` or remove this section until they are ready. Do not include real financial information, personal email addresses, passwords, session cookies, or tokens.

---

## Features

### Authentication and account security
- User registration, login, session restoration, and logout.
- JWT-based authentication stored in an `HttpOnly` cookie.
- Password hashing with `bcryptjs`.
- Protected routes and user-scoped database queries.

### Dashboard
- Monthly income, expense, net balance, and transaction-count summaries.
- Income-versus-expenses chart.
- Recent transactions for the selected month.

### Transaction management
- Create, edit, view, and delete income and expense transactions.
- Search by description.
- Filter by transaction type, category, and month.
- Server-side pagination.
- INR formatting.

### Monthly budgets
- Create or update a monthly budget by expense category.
- Track spending progress against each budget.
- Status cues for on-track, warning, limit-reached, and over-budget states.
- Identify expense categories without a budget.

### Analytics
- Income and expense breakdown by category.
- Category share percentages.
- Monthly income, expense, and net-balance trends across selectable time windows.

### User experience
- Responsive layout for desktop and mobile.
- Loading, empty, and error states.
- Accessible form labels and keyboard-focused interactions.
- Confirmation before destructive actions.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4 |
| Routing and UI | React Router 7, lucide-react |
| Charts and dates | Recharts, date-fns |
| HTTP client | Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose 9 |
| Authentication | JWT, bcryptjs, HttpOnly cookies |
| Validation and security | express-validator, Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest, mongodb-memory-server |
| Deployment | Vercel (frontend), Render (backend) |

---

## Architecture

```text
Browser
  |
  | React application
  | Vercel production hosting
  |
  | /api/* requests (Vercel rewrite)
  v
Express REST API
  |-- Authentication and validation middleware
  |-- Transaction, budget, and analytics routes
  |-- Controllers and services
  |
  v
MongoDB Atlas
```

In production, Vercel rewrites `/api/*` requests to the Render API. This keeps browser API requests on the frontend origin and supports the application's first-party HttpOnly authentication cookie.

### Money and date handling
- Amounts are entered and displayed in Indian rupees.
- The backend converts amounts to integer paise (`amountPaise` and `limitPaise`) for storage.
- Transaction dates are handled as date-only UTC values.
- Monthly summaries, budgets, and trend windows use consistent month boundaries.

---

## Live deployment

| Component | Deployment |
|---|---|
| Frontend | [ExpenseFlow on Vercel](https://expenseflow-eight-steel.vercel.app) |
| Backend | [ExpenseFlow API on Render](https://expenseflow-api-3129.onrender.com) |
| Health endpoint | [GET `/api/health`](https://expenseflow-api-3129.onrender.com/api/health) |
| Database | MongoDB Atlas |

### Production configuration

The backend is deployed from the `server/` directory on Render. The frontend is deployed from `client/` on Vercel.

Configure these environment variables in the hosting provider. Never commit actual secret values.

#### Backend (`server/`)

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Set to `production` |
| `PORT` | Supplied by the hosting platform |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Strong, unique production signing secret |
| `CLIENT_ORIGIN` | Exact production Vercel origin |

#### Frontend (`client/`)

The frontend uses a relative `/api` base URL. The Vercel rewrite configuration in `client/vercel.json` forwards API requests to the Render backend.

---

## Local development

### Prerequisites
- Node.js (LTS recommended) and npm.
- A MongoDB Atlas cluster or a local MongoDB instance.

### 1. Clone the repository

```bash
git clone https://github.com/gauri-sharma9/expenseflow.git
cd expenseflow
```

### 2. Configure the backend environment

In PowerShell:

```powershell
Copy-Item .\server\.env.example .\server\.env
```

Set the values in `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/expenseflow?retryWrites=true&w=majority
JWT_SECRET=<your-long-random-secret>
CLIENT_ORIGIN=http://localhost:5173
```

Use your own MongoDB connection string and a unique local JWT secret. Keep `.env` files out of version control.

### 3. Install dependencies

Open two terminal windows.

Backend:

```powershell
cd server
npm install
```

Frontend:

```powershell
cd client
npm install
```

### 4. Start the application

Backend terminal:

```powershell
cd server
npm run dev
```

Frontend terminal:

```powershell
cd client
npm run dev
```

Open the Vite development URL shown in the terminal (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to the backend at `http://localhost:5000`.

---

## API overview

Protected endpoints require a valid authentication cookie.

| Area | Method | Endpoint | Description |
|---|---|---|---|
| Health | `GET` | `/api/health` | Service health check |
| Auth | `POST` | `/api/auth/register` | Register an account |
| Auth | `POST` | `/api/auth/login` | Log in and set the session cookie |
| Auth | `POST` | `/api/auth/logout` | Log out and clear the cookie |
| Auth | `GET` | `/api/auth/me` | Get the current user |
| Transactions | `POST` | `/api/transactions` | Create a transaction |
| Transactions | `GET` | `/api/transactions` | List transactions with filters and pagination |
| Transactions | `GET` | `/api/transactions/:id` | Get one transaction |
| Transactions | `PUT` | `/api/transactions/:id` | Update a transaction |
| Transactions | `DELETE` | `/api/transactions/:id` | Delete a transaction |
| Budgets | `PUT` | `/api/budgets` | Create or update a monthly category budget |
| Budgets | `GET` | `/api/budgets` | List budgets |
| Budgets | `GET` | `/api/budgets/status` | Get budget progress and status |
| Budgets | `DELETE` | `/api/budgets/:id` | Delete a budget |
| Analytics | `GET` | `/api/analytics/summary` | Monthly financial summary |
| Analytics | `GET` | `/api/analytics/categories` | Category totals and percentages |
| Analytics | `GET` | `/api/analytics/trends` | Multi-month income, expense, and net trends |

The transactions list endpoint supports query parameters such as `page`, `limit`, `type`, `category`, `month`, and `search`. Analytics endpoints accept parameters for the requested type or time window.

---

## Testing and quality checks

Run backend tests:

```powershell
cd server
npm test
```

Run frontend lint and production build:

```powershell
cd client
npm run lint
npm run build
```

The repository's recorded verification results include:
- Backend: 6 test suites and 60 tests passed.
- Frontend: lint completed with 0 errors and 0 warnings.
- Frontend production build completed successfully.

Run these commands again after making changes to confirm the current checkout still passes.

---

## Security notes

- Passwords are hashed; plaintext passwords should never be stored.
- Authentication tokens are held in HttpOnly cookies rather than browser local storage.
- Protected database operations are scoped to the authenticated user.
- Request validation, authentication rate limiting, and Helmet security headers are enabled.
- Keep `server/.env`, production secrets, database credentials, and session tokens private.
- Use synthetic data in screenshots and demo accounts. Do not publish a real user's financial data or credentials.

---

## Repository structure

```text
expenseflow/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── utils/
│   ├── vercel.json
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── screenshots/
├── Dockerfile
└── README.md
```

---

## Future improvements

Potential next steps for the project:
- Add exportable transaction reports.
- Add recurring transactions.
- Add richer date-range and comparison filters.
- Add automated end-to-end tests for critical user journeys.
- Add monitoring and error reporting for production.

---

## Author

**Gauri Sharma**

- GitHub: [@gauri-sharma9](https://github.com/gauri-sharma9)

---

*ExpenseFlow is a portfolio project. It is intended for personal finance tracking and demonstration purposes, not as a banking, accounting, or investment-advisory service.*

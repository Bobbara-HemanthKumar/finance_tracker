# 💰 Personal Finance Tracker

A full-stack personal finance tracker built with **React + MUI** (frontend) and **Node.js + Express + Sequelize + PostgreSQL** (backend).

---

## ✨ Features

- **Authentication** — JWT-based register/login with bcrypt password hashing
- **Transactions** — Full CRUD with filtering, pagination, search, tags, recurring support
- **Budgets** — Set monthly/weekly/yearly budget limits per category with % progress
- **Analytics** — Pie charts, bar charts, area charts for category breakdown & monthly trends
- **Real-time Alerts** — Server-Sent Events (SSE) for live budget overspend notifications
- **Dashboard** — Net balance, savings rate, income vs expenses trend, recent transactions
- **Settings** — Profile, currency, income, alert threshold, password change
- **20 Default Categories** — Pre-seeded with icons and colors

---

## 🏗️ Tech Stack

| Layer      | Tech                                              |
|------------|---------------------------------------------------|
| Frontend   | React 18, MUI v5, Recharts, React Router v6, Axios |
| Backend    | Node.js, Express 4, Sequelize ORM, JWT, bcryptjs   |
| Database   | PostgreSQL                                        |
| Real-time  | Server-Sent Events (SSE)                          |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

---

### 1. Database Setup

```sql
CREATE DATABASE finance_tracker;
```

---

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials and JWT secret

npm install

# Run migrations (creates all tables)
npx sequelize-cli db:migrate

# Seed default categories
npx sequelize-cli db:seed:all

# Start dev server
npm run dev
# → http://localhost:5000
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install

# Optional: create .env if API is on a different host
# echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

npm start
# → http://localhost:3000
```

---

## 📁 Project Structure

```
finance-tracker/
├── backend/
│   ├── config/
│   │   └── database.js          # Sequelize config
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── categoryController.js
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── migrations/              # Sequelize migrations
│   ├── models/
│   │   ├── index.js
│   │   ├── user.js
│   │   ├── transaction.js
│   │   ├── budget.js
│   │   └── category.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   └── categories.js
│   ├── seeders/
│   │   └── 20240101000001-default-categories.js
│   ├── server.js                # Express app + SSE endpoint
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── api/
        │   └── index.js         # Axios client + all API calls
        ├── components/
        │   ├── AuthPage.js
        │   ├── analytics/
        │   │   └── Analytics.js
        │   ├── budgets/
        │   │   └── Budgets.js
        │   ├── common/
        │   │   ├── AppLayout.js
        │   │   └── StatCard.js
        │   ├── dashboard/
        │   │   └── Dashboard.js
        │   ├── settings/
        │   │   └── Settings.js
        │   └── transactions/
        │       ├── TransactionForm.js
        │       └── Transactions.js
        ├── context/
        │   └── AuthContext.js
        ├── hooks/
        │   └── useAlerts.js     # SSE hook for budget alerts
        ├── utils/
        │   └── index.js         # formatCurrency, formatDate, etc.
        ├── theme.js             # Dark MUI theme
        ├── App.js
        └── index.js
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| POST   | /api/auth/register     | Register new user    |
| POST   | /api/auth/login        | Login                |
| GET    | /api/auth/me           | Get current user     |
| PUT    | /api/auth/profile      | Update profile       |
| PUT    | /api/auth/change-password | Change password   |

### Transactions
| Method | Endpoint                             | Description               |
|--------|--------------------------------------|---------------------------|
| GET    | /api/transactions                    | List (filter/paginate)    |
| POST   | /api/transactions                    | Create                    |
| GET    | /api/transactions/:id                | Get one                   |
| PUT    | /api/transactions/:id                | Update                    |
| DELETE | /api/transactions/:id                | Delete                    |
| GET    | /api/transactions/summary            | Income/expense totals      |
| GET    | /api/transactions/monthly-trend      | Monthly chart data         |
| GET    | /api/transactions/category-breakdown | Pie chart data             |

### Budgets
| Method | Endpoint             | Description          |
|--------|----------------------|----------------------|
| GET    | /api/budgets         | List with spending   |
| POST   | /api/budgets         | Create               |
| PUT    | /api/budgets/:id     | Update               |
| DELETE | /api/budgets/:id     | Delete               |
| GET    | /api/budgets/alerts  | Active alerts        |

### Categories
| Method | Endpoint               | Description         |
|--------|------------------------|---------------------|
| GET    | /api/categories        | List all            |
| POST   | /api/categories        | Create custom        |
| PUT    | /api/categories/:id    | Update (own only)    |
| DELETE | /api/categories/:id    | Delete (own only)    |

### Real-time
| Method | Endpoint              | Description                         |
|--------|-----------------------|-------------------------------------|
| GET    | /api/alerts/stream    | SSE stream — budget alerts every 30s |

---

## 🗄️ Database Schema

```
users
  id (UUID PK), name, email, password, currency, monthlyIncome, alertThreshold

categories
  id (UUID PK), name, icon, color, type (expense|income|both), isDefault, userId (FK→users)

transactions
  id (UUID PK), amount, type (income|expense|transfer), description, date,
  notes, tags[], isRecurring, recurringInterval, paymentMethod,
  userId (FK→users), categoryId (FK→categories)

budgets
  id (UUID PK), name, amount, period (weekly|monthly|yearly),
  startDate, endDate, alertEnabled, alertThreshold,
  userId (FK→users), categoryId (FK→categories)
```

---

## 🌱 Extending the App

Ideas to take it further:

- **CSV/PDF Export** — Export transactions as CSV or PDF reports
- **Recurring transaction auto-creation** — Cron job to create recurring transactions
- **Multi-account support** — Track checking, savings, credit card separately
- **Goals tracking** — Savings goals with progress bars
- **AI insights** — Use Claude API to analyze spending patterns
- **Mobile app** — React Native with the same backend
- **Email reports** — Weekly/monthly digest via Nodemailer

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens expire in 7 days
- All routes protected by auth middleware
- Users can only access their own data
- Input validation via express-validator

---

## 📄 License

MIT

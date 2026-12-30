# FinFlow — Personal Money Dashboard

A responsive personal finance and cash flow dashboard built with **React**, **Vite**, **Chart.js**, and **Vitest**. Track monthly income, expenses, balance, savings rate, and spending categories with exact cent-based calculations and persistent browser storage.

## Overview

**FinFlow** delivers a fintech-style SaaS experience completely client-side. All summary KPIs, expense category distributions, rolling 6-month cash flow comparisons, and filtered ledgers update dynamically as you add, edit, delete, or browse transactions across any month and year.

## Features

- **Dashboard Overview**: Four month-scoped summary cards (Total Income, Total Expenses, Current Balance, Savings Rate) with month-over-month delta indicators when prior-month data exists.
- **Interactive Navigation**: Functional views for **Dashboard**, **Transactions**, **Income**, **Expenses**, **Reports**, and **Settings**, plus a live Monthly Savings Health widget in the navy sidebar.
- **Month & Year Selector**: Previous/next chevron buttons, native `<input type="month">` picker for any month and year, and a quick **Current Month** jump chip.
- **Add / Edit / Delete Transactions**: Modal form supporting both Income and Expense types, dynamic category lists, positive 2-decimal amount validation, inline error states, custom confirmation dialog on delete, and toast feedback.
- **Interactive Data Visualizations (Chart.js)**:
  - **Income vs Expenses Bar Chart**: Rolling 6-month cash flow window ending at the selected month. Click any bar to jump directly to that month.
  - **Expense Distribution Doughnut Chart**: Center total readout, category share bars, formatted hover tooltips, and dedicated empty state when no expenses exist for the selected month.
- **Search, Filtering & Sorting**: Global search synced between the header and filter panel, Type filter, dynamic Category filter, Sort options (Newest, Oldest, Highest Amount, Lowest Amount), and Clear Filters button.
- **Reports & Insights**: 6-month net flow KPIs, category breakdown table with entry counts and averages, clickable multi-month summary table, and data-driven spending insights.
- **Settings & Persistence**: Automatic `localStorage` persistence (empty state persists when cleared), malformed-JSON recovery with warning toast, selectable currency display (`USD $`, `INR ₹`, `EUR €`, `GBP £`), JSON backup export, sample dataset reload, and storage diagnostics.
- **Responsive Design**: Collapsible slide-over mobile sidebar drawer, stacked KPI grids, resizing charts, and mobile-friendly transaction card rows.

## Technologies Used

- **React 18** (`react`, `react-dom`)
- **Vite 6** (`vite`, `@vitejs/plugin-react`)
- **Chart.js 4** & **react-chartjs-2**
- **Lucide React** (`lucide-react`)
- **Vitest 2** (`vitest`)
- **CSS3** with custom properties, `tabular-nums`, and responsive media queries

## Financial Calculation Methodology

All aggregation lives inside the pure module [`src/utils/calculations.js`](src/utils/calculations.js), completely decoupled from React components and browser APIs:

1. **Integer Cents Arithmetic**: Amounts are converted using `Math.round((amount + Math.sign(amount) * 1e-9) * 100)` before summing and converted back cleanly with `fromCents()` to eliminate IEEE-754 floating-point drift (e.g., `0.1 + 0.2 === 0.3`).
2. **Strict Month Scoping**: `summariseTransactions(transactions, selectedMonth)` scopes `totalIncome`, `totalExpenses`, `balance`, `savingsRate`, `categoryDistribution`, `incomeByCategory`, and `filteredTransactions` strictly to valid entries matching `selectedMonth` (`YYYY-MM`).
3. **Signed Savings Rate**: Calculated as:

   ```text
   savingsRate = totalIncome > 0 ? round(((totalIncome - totalExpenses) / totalIncome) * 100, 1) : 0
   ```

   Deficit months accurately display negative savings rates; zero-income months return `0.0%` safely.
4. **Exact Category Percentages**: Expense and income breakdowns use largest-remainder rounding to 1 decimal place so non-empty distributions always sum to exactly `100.0%`.
5. **Defensive Record Sanitization**: Non-array inputs, malformed dates (e.g., `2026-02-31`), invalid types, zero/negative/NaN/`Infinity` amounts, and amounts exceeding 2 decimal places are safely ignored without throwing.

## Component Architecture

- **`src/App.jsx`**: Coordinates active page, selected month, synced filter state, modal workflows, and toast notifications.
- **`src/hooks/`**: `useTransactions.js` (CRUD + persistence + currency settings) and `useToast.js` (auto-dismiss toast queue).
- **`src/utils/`**: `calculations.js` (pure aggregation & validation), `storage.js` (`localStorage` + 6-month anchored starter dataset + JSON export), `formatters.js` (currency/date/month formatting), and `constants.js` (categories, palette, currencies, limits).
- **`src/components/`**: `Sidebar`, `Header`, `MonthSelector`, `SummaryCard`, `TransactionForm`, `TransactionList`, `FilterPanel`, `ExpenseChart`, `IncomeExpenseChart`, `ConfirmModal`, `ToastContainer`, and `Footer`.
- **`src/pages/`**: `DashboardPage`, `TransactionsPage` (handles Transactions, Income, and Expenses modes), `ReportsPage`, and `SettingsPage`.

## Installation

```bash
git clone https://github.com/panchaksharayya12/money-dashboard.git
cd money-dashboard
npm install
```

## Running Instructions

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Testing Commands

Run the Vitest unit test suite covering income/expense totals, balance (positive, zero, deficit), savings rate edge cases, strict monthly filtering, floating-point precision, category distribution percentages, 6-month rolling comparison windows, and malformed data resilience:

```bash
npm test
```

Watch mode during development:

```bash
npm run test:watch
```

## Project Structure

```text
money-dashboard/
  index.html
  vite.config.js
  package.json
  .gitignore
  README.md
  public/
    favicon.svg
    screenshots/
  src/
    main.jsx
    App.jsx
    components/
      Sidebar.jsx
      Header.jsx
      SummaryCard.jsx
      TransactionForm.jsx
      TransactionList.jsx
      MonthSelector.jsx
      ExpenseChart.jsx
      IncomeExpenseChart.jsx
      FilterPanel.jsx
      ConfirmModal.jsx
      ToastContainer.jsx
      Footer.jsx
    pages/
      DashboardPage.jsx
      TransactionsPage.jsx
      ReportsPage.jsx
      SettingsPage.jsx
    hooks/
      useTransactions.js
      useToast.js
    utils/
      calculations.js
      storage.js
      constants.js
      formatters.js
    tests/
      calculations.test.js
    styles/
      variables.css
      global.css
      layout.css
      components.css
      responsive.css
```

## Screenshots

| View | Preview |
| --- | --- |
| Desktop Dashboard | ![FinFlow Desktop Dashboard](public/screenshots/money-desktop.png) |
| Reports & Cash Flow | ![FinFlow Reports View](public/screenshots/money-reports.png) |
| Mobile Responsive View | ![FinFlow Mobile View](public/screenshots/money-mobile.png) |

## Developer

- **Name**: Panchaksharayya
- **GitHub**: [@panchaksharayya12](https://github.com/panchaksharayya12)

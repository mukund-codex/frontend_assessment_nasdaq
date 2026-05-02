# Stock Portfolio Simulator

A production-ready React application for simulating an equal-weight stock portfolio using the provided historical CSV files.

## Features

- Select a start date and end date within the dataset range
- Choose multiple stocks using checkboxes
- Enter an initial investment amount in USD
- Split the investment equally across selected stocks
- Calculate ending portfolio value, profit/loss, and percentage return
- Render a dynamic line chart for portfolio value across the selected time range
- Handle non-trading days by falling back to the nearest previous trading date
- Show loading states and validation errors for invalid inputs

## Project Structure

```text
.
├── Dockerfile
├── README.md
├── docker-compose.yml
├── index.html
├── package.json
├── public
│   └── sources
│       ├── stock_identifiers.csv
│       └── stock_prices.csv
├── source_files
│   ├── stock_identifiers.csv
│   └── stock_prices.csv
├── src
│   ├── App.jsx
│   ├── components
│   │   ├── Chart.jsx
│   │   ├── Form.jsx
│   │   └── Summary.jsx
│   ├── hooks
│   │   └── useStockData.js
│   ├── main.jsx
│   ├── styles.css
│   └── utils
│       ├── calculations.js
│       └── dateUtils.js
└── vite.config.js
```

## Setup

### Local development

```bash
npm install
npm run dev
```

The app runs on [http://localhost:3000](http://localhost:3000).

### Docker

```bash
docker-compose up --build
```

The Dockerized app is exposed on [http://localhost:3000](http://localhost:3000).

## Assumptions

- The dataset range is determined from the CSV price file.
- Fractional shares are allowed so the full equal-weight allocation is invested.
- Closing price is used for both purchase-day and valuation-day calculations.
- When the selected date is a non-trading day, the app uses the nearest previous trading day.
- If a required stock price is missing for a selected trading date, the app shows a validation error.

## Calculation Explanation

1. Divide the initial investment equally by the number of selected stocks.
2. Resolve the requested start date to the nearest previous trading date in the dataset.
3. Resolve the requested end date to the nearest previous trading date in the dataset.
4. For each selected stock, compute shares as:

```text
shares purchased = equal allocation / closing price on effective start date
```

5. Compute ending value per stock as:

```text
ending value = shares purchased * closing price on effective end date
```

6. Sum ending values across all selected stocks:

```text
total portfolio value = Σ ending value per stock
profit/loss = total portfolio value - initial investment
percentage return = (profit/loss / initial investment) * 100
```

7. For the chart, keep each stock's share count fixed after the initial purchase and reprice the basket using each trading day's closing prices within the selected range.

## Tech Decisions

- **React + hooks**: keeps the solution simple, modern, and interview-friendly.
- **Vite**: fast local development and small production bundle.
- **Papa Parse**: clean client-side CSV parsing with header support.
- **Recharts**: straightforward responsive line chart implementation.
- **useMemo**: prevents unnecessary recalculation of portfolio metrics and chart series.
- **Static frontend-only architecture**: no backend needed because all source data is bundled and parsed in the browser.

## Notes

- The original CSVs are preserved in `source_files/`.
- The app serves copies from `public/sources/` so the browser can fetch them directly.

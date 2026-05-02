import { useEffect, useMemo, useState } from 'react';
import Form from './components/Form';
import PortfolioChart from './components/Chart';
import Summary from './components/Summary';
import { useStockData } from './hooks/useStockData';
import { calculatePortfolioMetrics } from './utils/calculations';

function App() {
  const { stocks, pricesBySymbol, availableDates, minDate, maxDate, isLoading, error } =
    useStockData();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [investmentAmount, setInvestmentAmount] = useState(10000);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    if (!availableDates.length) {
      return;
    }

    setStartDate((current) => current || minDate);
    setEndDate((current) => current || maxDate);
    setSelectedStocks((current) =>
      current.length ? current : stocks.slice(0, 3).map((stock) => stock.symbol)
    );
  }, [availableDates, minDate, maxDate, stocks]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const portfolioResult = useMemo(() => {
    if (!availableDates.length) {
      return null;
    }

    return calculatePortfolioMetrics({
      startDate,
      endDate,
      selectedStocks,
      investmentAmount: Number(investmentAmount),
      pricesBySymbol,
      availableDates
    });
  }, [availableDates, endDate, investmentAmount, pricesBySymbol, selectedStocks, startDate]);

  return (
    <div className="app-shell">
      <main className="app-container">
        <section className="hero-card">
          <div className="hero-topbar">
            <div>
              <p className="eyebrow">Portfolio Backtesting Assessment</p>
              <h1>Stock Portfolio Simulator</h1>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <span className="theme-toggle-label">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
          </div>
        </section>

        <Form
          startDate={startDate}
          endDate={endDate}
          minDate={minDate}
          maxDate={maxDate}
          stocks={stocks}
          selectedStocks={selectedStocks}
          investmentAmount={investmentAmount}
          isLoading={isLoading}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onSelectedStocksChange={setSelectedStocks}
          onInvestmentAmountChange={setInvestmentAmount}
        />

        <Summary
          isLoading={isLoading}
          error={error || portfolioResult?.error}
          result={portfolioResult}
        />

        <PortfolioChart
          isLoading={isLoading}
          error={error || portfolioResult?.error}
          data={portfolioResult?.chartData ?? []}
        />
      </main>
    </div>
  );
}

export default App;

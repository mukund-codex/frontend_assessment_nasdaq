function Form({
  startDate,
  endDate,
  minDate,
  maxDate,
  stocks,
  selectedStocks,
  investmentAmount,
  isLoading,
  onStartDateChange,
  onEndDateChange,
  onSelectedStocksChange,
  onInvestmentAmountChange
}) {
  const toggleStock = (symbol) => {
    if (selectedStocks.includes(symbol)) {
      onSelectedStocksChange(selectedStocks.filter((item) => item !== symbol));
      return;
    }

    onSelectedStocksChange([...selectedStocks, symbol]);
  };

  return (
    <section className="panel-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Inputs</p>
          <h2>Configure the portfolio</h2>
        </div>
        <span className="range-pill">
          Dataset range: {minDate || '...'} to {maxDate || '...'}
        </span>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Start date</span>
          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
            disabled={isLoading}
          />
        </label>

        <label className="field">
          <span>End date</span>
          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={endDate}
            onChange={(event) => onEndDateChange(event.target.value)}
            disabled={isLoading}
          />
        </label>

        <label className="field field-wide">
          <span>Initial investment (USD)</span>
          <input
            type="number"
            min="0"
            step="100"
            value={investmentAmount}
            onChange={(event) => onInvestmentAmountChange(event.target.value)}
            disabled={isLoading}
            placeholder="Enter investment amount"
          />
        </label>
      </div>

      <div className="stock-picker">
        <p className="stock-picker-title">Select stocks</p>
        <div className="checkbox-grid">
          {stocks.map((stock) => (
            <label key={stock.symbol} className="stock-option">
              <input
                type="checkbox"
                checked={selectedStocks.includes(stock.symbol)}
                onChange={() => toggleStock(stock.symbol)}
                disabled={isLoading}
              />
              <span>{stock.symbol}</span>
              <small>{stock.name}</small>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Form;

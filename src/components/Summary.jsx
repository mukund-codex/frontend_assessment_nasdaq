import { formatCurrency, formatPercentage } from '../utils/calculations';

function Summary({ isLoading, error, result }) {
  if (isLoading) {
    return (
      <section className="panel-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Summary</p>
            <h2>Calculating results</h2>
          </div>
        </div>
        <p className="empty-state">Loading stock data and preparing portfolio metrics...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Summary</p>
            <h2>Validation message</h2>
          </div>
        </div>
        <p className="error-text">{error}</p>
      </section>
    );
  }

  if (!result) {
    return null;
  }

  const profitClass = result.profitLoss >= 0 ? 'positive' : 'negative';

  return (
    <section className="panel-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Summary</p>
          <h2>Portfolio outcome</h2>
        </div>
        <span className="range-pill">
          Trading dates used: {result.appliedStartDate} to {result.appliedEndDate}
        </span>
      </div>

      <div className="summary-grid">
        <article className="metric-card">
          <span>Total portfolio value</span>
          <strong>{formatCurrency(result.totalValue)}</strong>
        </article>

        <article className={`metric-card ${profitClass}`}>
          <span>Profit / loss</span>
          <strong>{formatCurrency(result.profitLoss)}</strong>
        </article>

        <article className={`metric-card ${profitClass}`}>
          <span>Percentage return</span>
          <strong>{formatPercentage(result.returnPercentage)}</strong>
        </article>
      </div>

      <div className="details-grid">
        {result.positions.map((position) => (
          <article key={position.symbol} className="detail-card">
            <h3>{position.symbol}</h3>
            <p>{position.name}</p>
            <dl>
              <div>
                <dt>Buy price</dt>
                <dd>{formatCurrency(position.buyPrice)}</dd>
              </div>
              <div>
                <dt>End price</dt>
                <dd>{formatCurrency(position.endPrice)}</dd>
              </div>
              <div>
                <dt>Shares</dt>
                <dd>{position.shares.toFixed(4)}</dd>
              </div>
              <div>
                <dt>Ending value</dt>
                <dd>{formatCurrency(position.endValue)}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Summary;

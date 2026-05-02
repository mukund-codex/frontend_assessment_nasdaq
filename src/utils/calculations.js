import { getDatesInRange, getNearestPreviousDate } from './dateUtils';

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function formatPercentage(value) {
  return `${(Number(value) || 0).toFixed(2)}%`;
}

function getNearestPricePoint(stockPriceMap, targetDate) {
  const stockDates = Object.keys(stockPriceMap ?? {}).sort();
  const effectiveDate = getNearestPreviousDate(targetDate, stockDates);

  if (!effectiveDate) {
    return null;
  }

  return {
    date: effectiveDate,
    pricePoint: stockPriceMap[effectiveDate]
  };
}

export function calculatePortfolioMetrics({
  startDate,
  endDate,
  selectedStocks,
  investmentAmount,
  pricesBySymbol,
  availableDates
}) {
  if (!startDate || !endDate) {
    return { error: 'Please select both a start date and an end date.' };
  }

  if (startDate > endDate) {
    return { error: 'Start date must be earlier than or equal to the end date.' };
  }

  if (!selectedStocks.length) {
    return { error: 'Please select at least one stock to build the portfolio.' };
  }

  if (!Number.isFinite(investmentAmount) || investmentAmount <= 0) {
    return { error: 'Initial investment must be greater than 0.' };
  }

  const appliedStartDate = getNearestPreviousDate(startDate, availableDates);
  const appliedEndDate = getNearestPreviousDate(endDate, availableDates);

  if (!appliedStartDate || !appliedEndDate) {
    return { error: 'Selected dates are outside the available dataset range.' };
  }

  if (appliedStartDate > appliedEndDate) {
    return { error: 'No valid trading dates exist between the selected range.' };
  }

  const amountPerStock = investmentAmount / selectedStocks.length;

  // Investment logic:
  // We split the initial capital equally across every selected stock,
  // use the closing price on the effective start trading day,
  // and allow fractional shares so the entire allocation is invested.
  const positions = selectedStocks.map((symbol) => {
    const startPoint = getNearestPricePoint(pricesBySymbol[symbol], appliedStartDate);
    const endPoint = getNearestPricePoint(pricesBySymbol[symbol], appliedEndDate);
    const startPrice = startPoint?.pricePoint?.close;
    const endPrice = endPoint?.pricePoint?.close;
    const name = startPoint?.pricePoint?.name ?? endPoint?.pricePoint?.name ?? symbol;

    if (!startPrice || !endPrice) {
      return {
        symbol,
        name,
        buyPrice: 0,
        endPrice: 0,
        shares: 0,
        endValue: 0,
        hasMissingPrice: true
      };
    }

    const shares = amountPerStock / startPrice;
    const endValue = shares * endPrice;

    return {
      symbol,
      name,
      buyPrice: startPrice,
      endPrice,
      buyDate: startPoint.date,
      valueDate: endPoint.date,
      shares,
      endValue,
      hasMissingPrice: false
    };
  });

  if (positions.some((position) => position.hasMissingPrice)) {
    return { error: 'One or more selected stocks are missing price data for the chosen period.' };
  }

  const rangeDates = getDatesInRange(appliedStartDate, appliedEndDate, availableDates);

  // Chart aggregation logic:
  // For each trading day in the effective range, we reuse the fixed share count
  // calculated on the start date and reprice the whole basket using that day's close.
  // This produces a daily time series for the equal-weight portfolio.
  const chartData = rangeDates.map((date) => {
    const value = positions.reduce((total, position) => {
      const dailyPoint = getNearestPricePoint(pricesBySymbol[position.symbol], date);
      const close = dailyPoint?.pricePoint?.close;
      return total + position.shares * (close ?? 0);
    }, 0);

    return {
      date,
      value: Number(value.toFixed(2))
    };
  });

  const totalValue = positions.reduce((total, position) => total + position.endValue, 0);
  const profitLoss = totalValue - investmentAmount;
  const returnPercentage = (profitLoss / investmentAmount) * 100;

  return {
    appliedStartDate,
    appliedEndDate,
    totalValue,
    profitLoss,
    returnPercentage,
    positions,
    chartData
  };
}

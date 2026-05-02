import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';

const IDENTIFIERS_URL = '/sources/stock_identifiers.csv';
const PRICES_URL = '/sources/stock_prices.csv';

function sanitizeId(value) {
  return String(value ?? '').replace(/,/g, '').trim();
}

function parseNumber(value) {
  const parsed = Number(String(value ?? '').replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export function useStockData() {
  const [state, setState] = useState({
    stocks: [],
    pricesBySymbol: {},
    availableDates: [],
    isLoading: true,
    error: ''
  });

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [identifiersResponse, pricesResponse] = await Promise.all([
          fetch(IDENTIFIERS_URL),
          fetch(PRICES_URL)
        ]);

        if (!identifiersResponse.ok || !pricesResponse.ok) {
          throw new Error('Unable to load source CSV files.');
        }

        const [identifiersCsv, pricesCsv] = await Promise.all([
          identifiersResponse.text(),
          pricesResponse.text()
        ]);

        const identifiersRows = Papa.parse(identifiersCsv, {
          header: true,
          skipEmptyLines: true
        }).data;

        const pricesRows = Papa.parse(pricesCsv, {
          header: true,
          skipEmptyLines: true
        }).data;

        const stocks = identifiersRows.map((row) => ({
          id: sanitizeId(row.id_stock),
          name: row.name?.trim() ?? '',
          symbol: row.symbol?.trim() ?? ''
        }));

        const symbolById = Object.fromEntries(stocks.map((stock) => [stock.id, stock.symbol]));
        const nameBySymbol = Object.fromEntries(stocks.map((stock) => [stock.symbol, stock.name]));
        const pricesBySymbol = {};
        const allDates = new Set();

        pricesRows.forEach((row) => {
          const symbol = symbolById[sanitizeId(row.id_stock)];

          if (!symbol || !row.date) {
            return;
          }

          if (!pricesBySymbol[symbol]) {
            pricesBySymbol[symbol] = {};
          }

          pricesBySymbol[symbol][row.date] = {
            close: parseNumber(row.close),
            high: parseNumber(row.high),
            low: parseNumber(row.low),
            name: nameBySymbol[symbol]
          };
          allDates.add(row.date);
        });

        if (isMounted) {
          setState({
            stocks,
            pricesBySymbol,
            availableDates: Array.from(allDates).sort(),
            isLoading: false,
            error: ''
          });
        }
      } catch (error) {
        if (isMounted) {
          setState({
            stocks: [],
            pricesBySymbol: {},
            availableDates: [],
            isLoading: false,
            error: error instanceof Error ? error.message : 'Unknown error while loading data.'
          });
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const minDate = useMemo(() => state.availableDates[0] ?? '', [state.availableDates]);
  const maxDate = useMemo(
    () => state.availableDates[state.availableDates.length - 1] ?? '',
    [state.availableDates]
  );

  return {
    ...state,
    minDate,
    maxDate
  };
}

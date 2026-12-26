import {
  getHoldingWeight as calculateHoldingWeight,
  getPortfolioTotals,
  type PortfolioHolding,
} from "@/features/portfolio/portfolio-calculations";
import {
  portfolioCashEvents,
  portfolioMonthlyValuations,
  portfolioPurchases,
} from "@/features/portfolio/portfolio-detail";

const latestValuation = portfolioMonthlyValuations.at(-1);
if (!latestValuation) throw new Error("The portfolio needs at least one monthly valuation");
const asOf = latestValuation.date;
const costBasisBySymbol = new Map<string, number>();
for (const purchase of portfolioPurchases) {
  if (purchase.date > asOf) continue;
  costBasisBySymbol.set(
    purchase.symbol,
    (costBasisBySymbol.get(purchase.symbol) ?? 0) + purchase.grossAmount + purchase.fees,
  );
}

export function getPositionValue(month: (typeof portfolioMonthlyValuations)[number], symbol: string) {
  const reported: Readonly<Record<string, number>> = "reportedValues" in month ? month.reportedValues : {};
  const prices: Readonly<Record<string, number>> = month.prices;
  const shares: Readonly<Record<string, number>> = month.shares;
  return reported[symbol] ?? prices[symbol]! * shares[symbol]!;
}

export const portfolioHoldings: ReadonlyArray<PortfolioHolding> = Object.entries(latestValuation.shares)
  .filter(([, shares]) => shares > 0)
  .map(([symbol, shares]) => {
    const price = latestValuation.prices[symbol as keyof typeof latestValuation.prices];
    return {
      symbol,
      shares,
      costBasis: costBasisBySymbol.get(symbol) ?? 0,
      price,
      marketValue: getPositionValue(latestValuation, symbol),
    };
  });

const roundCents = (amount: number) => Math.round(amount * 100) / 100;
const cashTotals = portfolioCashEvents.reduce(
  (totals, event) => {
    if (event.date > asOf) return totals;
    if (event.kind === "financingInterest") totals.financingInterest -= event.amount;
    else totals.netDividends += event.amount;
    return totals;
  },
  { netDividends: 0, financingInterest: 0 },
);
export const portfolioIncome = {
  netDividends: roundCents(cashTotals.netDividends),
  financingInterest: roundCents(cashTotals.financingInterest),
} as const;

// Month-end since-inception annualized XIRR; null denotes a horizon below 30 days.
export const portfolioMonthlyReturns = portfolioMonthlyValuations.map(
  ({ date, stockValue, portfolioXirr, benchmarkXirr }) => ({
    date,
    marketValue: stockValue,
    portfolioXirr,
    benchmarkXirr,
  }),
);

const latestMonth = portfolioMonthlyReturns.at(-1)!;
if (latestMonth.portfolioXirr === null || latestMonth.benchmarkXirr === null) {
  throw new Error("The latest portfolio month must have verified annualized returns");
}

const totals = getPortfolioTotals(portfolioHoldings, portfolioIncome);

export const portfolioSnapshot = {
  asOf,
  ...totals,
  ...portfolioIncome,
  xirr: latestMonth.portfolioXirr,
  benchmarkXirr: latestMonth.benchmarkXirr,
  benchmark: "SPY",
  updateFrequency: "Monthly",
} as const;

export function getHoldingWeight(marketValue: number, portfolioMarketValue = portfolioSnapshot.marketValue) {
  return calculateHoldingWeight(marketValue, portfolioMarketValue);
}

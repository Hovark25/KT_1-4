export class InvestmentOptimizer {
  max_profit_1d(stocks, budget) {
    const b = Math.max(0, budget | 0);
    const dp = Array(b + 1).fill(0);
    const take = Array.from({ length: stocks.length }, () => Array(b + 1).fill(false));

    for (let i = 0; i < stocks.length; i++) {
      const c = stocks[i].cost | 0;
      const p = Number(stocks[i].profit) || 0;

      for (let w = b; w >= c; w--) {
        const cand = dp[w - c] + p;
        if (cand > dp[w]) {
          dp[w] = cand;
          take[i][w] = true;
        }
      }
    }

    let w = b;
    const selected = [];
    for (let i = stocks.length - 1; i >= 0; i--) {
      if (take[i][w]) {
        selected.push(stocks[i]);
        w -= stocks[i].cost | 0;
      }
    }
    selected.reverse();

    const bestProfit = dp[b];
    return { profit: bestProfit, selected_stocks: selected };
  }

  max_profit_2d(stocks, total_budget, risk_limit, bond_rate = 0.05) {
    const B = Math.max(0, total_budget | 0);
    const r = Number.isFinite(risk_limit) ? risk_limit : 0;
    const limitStocks = Math.max(0, Math.min(B, Math.floor(B * r)));

    const bestStockBySpend = Array(limitStocks + 1).fill(0);
    bestStockBySpend[0] = 0;

    for (let s = 1; s <= limitStocks; s++) {
      bestStockBySpend[s] = this.max_profit_1d(stocks, s).profit;
    }

    const rate = Number(bond_rate);
    const out = { profit: -Infinity, stocks_amount: 0, bonds_amount: B };

    for (let s = 0; s <= limitStocks; s++) {
      const bonds = B - s;
      const profit = bestStockBySpend[s] + bonds * rate;
      if (profit > out.profit) {
        out.profit = profit;
        out.stocks_amount = s;
        out.bonds_amount = bonds;
      }
    }

    return out;
  }
}

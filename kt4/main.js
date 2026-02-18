import { readFile } from "node:fs/promises";
import { InvestmentOptimizer } from "./src/optimizer.js";

function argValue(key, def = null) {
  const i = process.argv.indexOf(key);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : def;
}

function round1(x) {
  return Math.round(x * 10) / 10;
}

async function main() {
  const file = argValue("--file", "./data/sample.json");
  const raw = await readFile(file, "utf8");
  const data = JSON.parse(raw);

  const budget = data.budget | 0;
  const riskLimit = Number(data.risk_limit);
  const bondRate = Number(data.bond_rate ?? 0.05);

  const stocks = (data.stocks || []).map(s => ({
    id: s.id,
    cost: s.cost | 0,
    profit: Number(s.profit) || 0
  }));

  const opt = new InvestmentOptimizer();

  const one = opt.max_profit_1d(stocks, budget);
  const ids = one.selected_stocks.map(s => s.id);

  console.log("Одномерное ДП:", "прибыль", one.profit, "(акции", ids.join(" и "), ")");

  const two = opt.max_profit_2d(stocks, budget, riskLimit, bondRate);
  console.log(
    "Двумерное ДП:",
    `(stocks: ${two.stocks_amount}, bonds: ${two.bonds_amount}, profit: ${round1(two.profit)})`
  );
}

main().catch(e => {
  console.error(e?.message || e);
  process.exit(1);
});

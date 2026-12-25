// SOL 1h Cash-First Dip Ladder: 40% Cash Floor, 8%+6% Tranches Below EMA24, Snap-Back Exit, 4% Stop
// Deterministic long-only spot bot for agent-fun/bars-replay/v1.
// Keeps at least 40% of equity in cash, buys weakness in two tranches
// across the hourly universe, exits on snap-back to EMA24, a 4% stop,
// or a 7% take-profit. A small trend sleeve rides confirmed uptrends.
import { runBars, type BarsState, type Batch, type OrderInput } from "./vendor/makefun-bars.ts";

const CASH_FLOOR = 0.40;
const TRANCHE_A = 0.08;
const TRANCHE_B_TOTAL = 0.14;
const TREND_WEIGHT = 0.06;
const STOP = 0.96;
const TAKE = 1.07;
const SLIP = 30;

type Mode = "dip" | "trend";
const history = new Map<string, number[]>();
const modes = new Map<string, Mode>();
const cooldownUntil = new Map<string, number>();
let barIndex = 0;

function ema(values: number[], period: number): number {
  const k = 2 / (period + 1);
  let out = values[0];
  for (let i = 1; i < values.length; i++) out = values[i] * k + out * (1 - k);
  return out;
}

function rsi(values: number[], period: number): number {
  if (values.length <= period) return 50;
  let gain = 0;
  let loss = 0;
  for (let i = values.length - period; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    if (d > 0) gain += d; else loss -= d;
  }
  if (loss === 0) return 100;
  const rs = gain / loss;
  return 100 - 100 / (1 + rs);
}

function decide(state: BarsState, batch: Batch): OrderInput[] {
  barIndex++;
  const orders: OrderInput[] = [];
  const equity = Number(batch.account.equity_quote_units);
  let cash = Number(batch.account.cash_quote_units);
  if (equity <= 0) return orders;

  for (const bar of batch.bars) {
    const sym = state.symbols.get(bar.symbol);
    if (!sym) continue;
    const close = Number(bar.c) / 10 ** sym.price_scale;
    const hist = history.get(bar.symbol) ?? [];
    hist.push(close);
    if (hist.length > 240) hist.shift();
    history.set(bar.symbol, hist);
    if (hist.length < 50) continue;

    const fast = ema(hist, 24);
    const slow = ema(hist, 48);
    const strength = rsi(hist, 14);
    const pos = state.positions.get(bar.symbol);
    const posValue = pos ? Number(state.value(bar.symbol, pos.qty)) : 0;
    const weight = posValue / equity;

    if (pos && pos.qty > 0n) {
      const mode = modes.get(bar.symbol) ?? "dip";
      const pnlRatio = pos.cost > 0n ? posValue / Number(pos.cost) : 1;
      const snapBack = mode === "dip" && close >= fast * 1.012;
      const trendBreak = mode === "trend" && close < fast;
      if (pnlRatio <= STOP || pnlRatio >= TAKE || snapBack || trendBreak) {
        orders.push({ side: "sell", symbol: bar.symbol, qty: pos.qty, max_slippage_bps: SLIP });
        modes.delete(bar.symbol);
        cooldownUntil.set(bar.symbol, barIndex + 2);
        continue;
      }
    }

    if (barIndex < (cooldownUntil.get(bar.symbol) ?? 0)) continue;

    let target = 0;
    let mode: Mode = "dip";
    if (close < fast * 0.965 && strength < 36) target = TRANCHE_B_TOTAL;
    else if (close < fast * 0.985 && strength < 42) target = TRANCHE_A;
    else if (close > slow && fast > slow && strength > 52 && strength < 72) {
      target = TREND_WEIGHT;
      mode = "trend";
    }
    if (target <= weight + 0.005) continue;
    if (pos && modes.get(bar.symbol) !== mode) continue;

    const room = Number(state.weightRoom(bar.symbol));
    const want = Math.min((target - weight) * equity, room, cash - CASH_FLOOR * equity);
    if (want < 2_000_000) continue;
    orders.push({
      side: "buy",
      symbol: bar.symbol,
      notional_quote_units: BigInt(Math.floor(want)),
      max_slippage_bps: SLIP,
    });
    modes.set(bar.symbol, mode);
    cash -= want;
  }
  return orders;
}

await runBars({ onBatch: decide });

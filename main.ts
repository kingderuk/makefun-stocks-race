// Cycle bot for the stocks race: one equal slot per symbol of the universe. A slot is opened
// whenever it is flat, and a held position is sold whole when its value at a close reaches
// 130% of its cost (take profit) or falls to 70% of its cost (the stop). After a sale fills,
// the slot is flat again and reopens on a later batch, so the cycle repeats for the whole
// window. All comparisons are exact integer arithmetic on the account the harness reports:
// no floats, no clock, no randomness.
import { BPS, runBars, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

/** Orders are decided on a close and fill at the next open; 5% of slippage room keeps an
 *  exit from being refused by an ordinary gap, and a refused order is simply sent again on
 *  the next bar while its reason still holds. */
const MAX_SLIPPAGE_BPS = 500;
/** Take profit: value at the close is at least 13/10 of the position's cost. */
const TP_NUM = 13n;
const TP_DEN = 10n;
/** The stop: value at the close is at most 7/10 of the position's cost. */
const SL_NUM = 7n;
const SL_DEN = 10n;

await runBars({
  onBatch(state, batch) {
    if (state.warmingUp) return [];
    const { caps, fees } = state.hello;
    const orders: (BuyInput | SellInput)[] = [];
    const fresh = new Set(batch.bars.map((b) => b.symbol));

    // Exits first: sell the whole position when a close crosses the take-profit line
    // (value at least 13/10 of cost) or the stop line (value at most 7/10 of cost).
    for (const { symbol } of state.hello.symbols) {
      const held = state.positions.get(symbol);
      if (held === undefined || !fresh.has(symbol)) continue;
      const value = state.value(symbol, held.qty);
      if (value * TP_DEN >= held.cost * TP_NUM || value * SL_DEN <= held.cost * SL_NUM) {
        orders.push({ side: 'sell', symbol, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
      }
    }

    // Entries: every flat symbol with a fresh bar takes one slot, equity over the number of
    // slots, capped by the position weight cap and by the cash this reply has not spent.
    // A symbol whose sale was decided on this same reply is still held in the account the
    // batch carried, so it is never flat here: its re-entry comes after the sale fills.
    const slots = Math.min(state.hello.symbols.length, caps.max_open_positions);
    const stake = state.equity / BigInt(slots);
    const byWeight = (BigInt(caps.max_weight_bps) * state.equity) / BPS;
    let cash = state.cash;
    for (const { symbol } of state.hello.symbols) {
      if (orders.length >= caps.max_orders_per_bar) break;
      if (state.positions.has(symbol) || !fresh.has(symbol)) continue;
      let slice = stake < byWeight ? stake : byWeight;
      if (cash < slice) slice = cash;
      if (slice === 0n || slice < BigInt(fees.min_notional_quote_units)) continue;
      orders.push({ side: 'buy', symbol, notional_quote_units: slice, max_slippage_bps: MAX_SLIPPAGE_BPS });
      cash -= slice;
    }
    return orders;
  },
});

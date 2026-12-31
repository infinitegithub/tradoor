// SPDX-License-Identifier: AGPL-3.0-only
// Tradoor Terminal © 2026 rsalianto, https://github.com/tradoor-terminal/tradoor (terms: LICENSING.md)

export type TicketUnit = 'usd' | 'coin' | 'margin';

const positive = (n: number) => Number.isFinite(n) && n > 0;

/** Only margin is multiplied by leverage. Never guess the leverage while the account loads. */
export function ticketSize(amount: number, unit: TicketUnit, price: number, leverage: number): number {
  if (!positive(amount)) return 0;
  if (unit === 'coin') return amount;
  if (!positive(price) || (unit === 'margin' && !positive(leverage))) return 0;
  const size = (unit === 'margin' ? amount * leverage : amount) / price;
  return positive(size) ? size : 0;
}

/** The slider and unit picker start with an order value, already leveraged. */
export function ticketAmount(value: number, unit: TicketUnit, price: number, leverage: number, decimals: number): number {
  if (!positive(value)) return 0;
  if (unit === 'margin') return positive(leverage) ? value / leverage : 0;
  if (unit === 'usd') return value;
  return positive(price) ? Math.floor((value / price) * 10 ** decimals + 1e-9) / 10 ** decimals : 0;
}

/** Estimate from the ticket's quantity precision and notional floor. The venue checks its exact lot rules. */
export function minimumCoins(price: number, decimals: number, minUsd: number, reduceOnly: boolean): number {
  if (!positive(price)) return 0;
  const scale = 10 ** decimals;
  return Math.max(1, reduceOnly ? 1 : Math.ceil((minUsd / price) * scale - 1e-9)) / scale;
}

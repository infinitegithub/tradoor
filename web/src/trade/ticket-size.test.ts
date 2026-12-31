// SPDX-License-Identifier: AGPL-3.0-only
// Tradoor Terminal © 2026 rsalianto, https://github.com/tradoor-terminal/tradoor (terms: LICENSING.md)

/// <reference lib="deno.ns" />
import { assertAlmostEquals, assertEquals } from 'jsr:@std/assert@1';
import { minimumCoins, ticketAmount, ticketSize } from './ticket-size.ts';

Deno.test('margin, order value and quantity describe the same order', () => {
  assertEquals(ticketSize(20, 'margin', 80000, 100), 0.025);
  assertEquals(ticketSize(2000, 'usd', 80000, 100), 0.025);
  assertEquals(ticketSize(0.025, 'coin', 80000, 100), 0.025);
  assertEquals(ticketSize(20, 'usd', 80000, 100), 0.00025);
  assertEquals(ticketSize(20, 'margin', 80000, 5), 0.00125);
});

Deno.test('the slider and switching units do not leverage a value twice', () => {
  assertEquals(ticketAmount(2000, 'margin', 80000, 100, 3), 20);
  assertEquals(ticketAmount(20, 'margin', 80000, 100, 3), 0.2);
  assertEquals(ticketAmount(2000, 'coin', 81000, 100, 3), 0.024);
  for (const unit of ['margin', 'coin', 'usd'] as const) {
    const amount = ticketAmount(123.45, unit, 12345, 7, 3);
    assertAlmostEquals(ticketSize(amount, unit, 12345, 7), 0.01);
  }
});

Deno.test('missing prices or leverage cannot create a margin order', () => {
  for (const bad of [0, -1, NaN, Infinity]) {
    assertEquals(ticketSize(20, 'margin', 80000, bad), 0);
    assertEquals(ticketSize(20, 'margin', bad, 100), 0);
    assertEquals(ticketSize(bad, 'margin', 80000, 100), 0);
    assertEquals(ticketAmount(2000, 'margin', 80000, bad, 3), 0);
  }
  assertEquals(ticketSize(20, 'usd', 80, 0), 0.25);
  assertEquals(ticketSize(2, 'coin', 0, 0), 2);
});

Deno.test('the estimate rounds up to a whole increment and skips the value floor when reducing', () => {
  assertEquals(minimumCoins(80000, 3, 50, false), 0.001);
  assertEquals(minimumCoins(80000, 3, 100, false), 0.002);
  assertEquals(minimumCoins(80000, 3, 100, true), 0.001);
  assertEquals(minimumCoins(50000, 3, 100, false), 0.002);
  assertEquals(minimumCoins(0, 3, 50, false), 0);
});

import type { Money } from "./types";

export function add(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`currency mismatch: ${a.currency} vs ${b.currency}`);
  }
  return { amountCents: a.amountCents + b.amountCents, currency: a.currency };
}

export function format(m: Money): string {
  const major = m.amountCents / 100;
  return `${major.toFixed(2)} ${m.currency}`;
}

export function applyDiscountPercent(m: Money, percent: number): Money {
  if (percent < 0 || percent > 100) {
    throw new Error(`invalid percent: ${percent}`);
  }
  const discountCents = Math.round((m.amountCents * percent) / 100);
  return { amountCents: m.amountCents - discountCents, currency: m.currency };
}

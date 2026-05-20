import { describe, expect, test } from "bun:test";
import { add, format, applyDiscountPercent } from "../src/money";

describe("add", () => {
  test("adds same-currency amounts", () => {
    const result = add(
      { amountCents: 100, currency: "USD" },
      { amountCents: 250, currency: "USD" },
    );
    expect(result.amountCents).toBe(350);
    expect(result.currency).toBe("USD");
  });

  test("throws on currency mismatch", () => {
    expect(() =>
      add(
        { amountCents: 100, currency: "USD" },
        { amountCents: 100, currency: "EUR" },
      ),
    ).toThrow();
  });
});

describe("format", () => {
  test("formats USD", () => {
    expect(format({ amountCents: 1234, currency: "USD" })).toBe("12.34 USD");
  });
});

describe("applyDiscountPercent", () => {
  test("10% off $100 should leave $90", () => {
    const result = applyDiscountPercent(
      { amountCents: 10000, currency: "USD" },
      10,
    );
    expect(result.amountCents).toBe(9000);
  });

  test("rejects negative percent", () => {
    expect(() =>
      applyDiscountPercent({ amountCents: 100, currency: "USD" }, -5),
    ).toThrow();
  });

  test("discount returns money", () => {
    const result = applyDiscountPercent(
      { amountCents: 10000, currency: "USD" },
      25,
    );
    expect(result).toBeDefined();
    expect(result.currency).toBe("USD");
  });
});

import { describe, expect, test } from "bun:test";
import { paginate } from "../src/pagination";

describe("paginate", () => {
  test("page 1 starts at offset 0", () => {
    const result = paginate({ page: 1, pageSize: 20, total: 100 });
    expect(result.offset).toBe(0);
  });

  test("page 2 starts at offset 20", () => {
    const result = paginate({ page: 2, pageSize: 20, total: 100 });
    expect(result.offset).toBe(20);
  });

  test("computes totalPages correctly", () => {
    const result = paginate({ page: 1, pageSize: 20, total: 95 });
    expect(result.totalPages).toBe(5);
  });

  test("last page has no next", () => {
    const result = paginate({ page: 5, pageSize: 20, total: 100 });
    expect(result.hasNext).toBe(false);
  });
});

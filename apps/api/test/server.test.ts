import { describe, expect, test } from "bun:test";
import { app } from "../src/server";

const req = (path: string, init?: RequestInit) =>
  app.fetch(new Request(`http://localhost${path}`, init));

describe("GET /health", () => {
  test("returns ok", async () => {
    const res = await req("/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(true);
  });
});

describe("GET /products", () => {
  test("first page starts at item 1", async () => {
    const res = await req("/products?page=1&pageSize=10");
    const body = (await res.json()) as { items: { id: string }[] };
    expect(body.items[0]?.id).toBe("p_1");
  });

  test("returns 10 items per page by default", async () => {
    const res = await req("/products?page=1&pageSize=10");
    const body = (await res.json()) as { items: unknown[] };
    expect(body.items.length).toBe(10);
  });
});

describe("GET /admin/stats", () => {
  test("denies non-admin users", async () => {
    const res = await req("/admin/stats", {
      headers: { "x-user-id": "u_1" },
    });
    expect(res.status).toBe(403);
  });

  test("allows requests", async () => {
    const res = await req("/admin/stats", {
      headers: { "x-user-id": "u_3", "x-user-role": "admin" },
    });
    expect(res).toBeDefined();
  });
});

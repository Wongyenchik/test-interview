import { describe, expect, test } from "bun:test";
import { app } from "../src/server";

const req = (path: string, init?: RequestInit) =>
  app.fetch(new Request(`http://localhost${path}`, init));

async function loginAs(email: string, password: string) {
  const res = await req("/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  const body = (await res.json()) as { token: string };
  return body.token;
}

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

describe("POST /login", () => {
  test("rejects wrong password", async () => {
    const res = await req("/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "alice@example.com",
        password: "wrong",
      }),
    });
    expect(res.status).toBe(401);
  });

  test("issues token for valid credentials", async () => {
    const token = await loginAs("alice@example.com", "alice-pass");
    expect(token.length).toBeGreaterThan(10);
  });
});

describe("GET /me", () => {
  test("requires bearer token", async () => {
    const res = await req("/me");
    expect(res.status).toBe(401);
  });

  test("rejects spoofed identity headers without token", async () => {
    const res = await req("/me", {
      headers: { "x-user-id": "u_3", "x-user-role": "admin" },
    });
    expect(res.status).toBe(401);
  });

  test("returns user for valid session", async () => {
    const token = await loginAs("alice@example.com", "alice-pass");
    const res = await req("/me", {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { email: string; role: string };
    expect(body.email).toBe("alice@example.com");
    expect(body.role).toBe("user");
  });
});

describe("GET /admin/stats", () => {
  test("denies non-admin users", async () => {
    const token = await loginAs("alice@example.com", "alice-pass");
    const res = await req("/admin/stats", {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(403);
  });

  test("denies spoofed admin headers without valid session", async () => {
    const res = await req("/admin/stats", {
      headers: { "x-user-id": "u_3", "x-user-role": "admin" },
    });
    expect(res.status).toBe(403);
  });

  test("allows admin with valid session", async () => {
    const token = await loginAs("admin@example.com", "admin-pass");
    const res = await req("/admin/stats", {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      userCount: number;
      productCount: number;
      adminId: string;
    };
    expect(body.userCount).toBeGreaterThan(0);
    expect(body.productCount).toBe(47);
    expect(body.adminId).toBe("u_3");
  });
});

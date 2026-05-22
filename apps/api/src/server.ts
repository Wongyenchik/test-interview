import { paginate } from "@interview/shared";
import { products, users } from "./data";
import {
  createSession,
  getUserFromRequest,
  requireAdmin,
  verifyPassword,
} from "./auth";

const json = (data: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });

export const app = {
  fetch(req: Request): Response | Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === "/health") {
      return json({ ok: true });
    }

    if (path === "/login" && req.method === "POST") {
      return handleLogin(req);
    }

    if (path === "/products" && req.method === "GET") {
      return handleProducts(req);
    }

    if (path === "/me" && req.method === "GET") {
      const user = getUserFromRequest(req);
      if (!user) return json({ error: "unauthorized" }, { status: 401 });
      return json(user);
    }

    if (path === "/admin/stats" && req.method === "GET") {
      const admin = requireAdmin(req);
      if (!admin) return json({ error: "forbidden" }, { status: 403 });
      return json({
        userCount: users.length,
        productCount: products.length,
        adminId: admin.id,
      });
    }

    return json({ error: "not found" }, { status: 404 });
  },
};

async function handleLogin(req: Request): Promise<Response> {
  const body = (await req.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;
  if (!body?.email || !body?.password) {
    return json({ error: "email and password required" }, { status: 400 });
  }
  const user = users.find((u) => u.email === body.email);
  if (!user || !verifyPassword(user.id, body.password)) {
    return json({ error: "invalid credentials" }, { status: 401 });
  }
  const token = createSession(user.id);
  return json({
    token,
    user: { id: user.id, email: user.email, role: user.role },
  });
}

function handleProducts(req: Request): Response {
  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "10");
  const p = paginate({ page, pageSize, total: products.length });
  const slice = products.slice(p.offset, p.offset + p.limit);
  return json({
    items: slice,
    total: products.length,
    page,
    pageSize,
    totalPages: p.totalPages,
  });
}

if (import.meta.main) {
  const server = Bun.serve({
    port: Number(process.env.PORT ?? 3000),
    fetch: app.fetch,
  });
  console.log(`API listening on http://localhost:${server.port}`);
}

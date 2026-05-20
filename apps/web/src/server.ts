const API_URL = process.env.API_URL ?? "http://localhost:3000";

const indexHtml = await Bun.file(
  new URL("../public/index.html", import.meta.url).pathname,
).text();

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3001),
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/") {
      return new Response(indexHtml.replace("__API_URL__", API_URL), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    if (url.pathname.startsWith("/api/")) {
      const target = `${API_URL}${url.pathname.replace("/api", "")}${url.search}`;
      const proxied = await fetch(target, {
        method: req.method,
        headers: req.headers,
        body: req.method === "GET" ? undefined : await req.text(),
      });
      return new Response(proxied.body, {
        status: proxied.status,
        headers: proxied.headers,
      });
    }

    return new Response("not found", { status: 404 });
  },
});

console.log(`Web listening on http://localhost:${server.port}`);
console.log(`Proxying /api/* to ${API_URL}`);

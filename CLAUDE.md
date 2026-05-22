# test-interview — agent guide

Bun monorepo used in live interviews. Rough edges are intentional; fix bugs and weak tests rather than rewriting the stack.

## Stack

- **Runtime:** Bun ≥ 1.3
- **Language:** TypeScript (ES modules)
- **Workspaces:** `apps/api`, `apps/web`, `packages/shared`
- **Tests:** `bun:test` (no Jest/Vitest)
- **CI:** GitHub Actions (must use Bun, not npm)

## Layout

```
apps/api/       HTTP API (products, login, /me, admin stats) — port 3000
apps/web/       Static UI + /api/* proxy to API — port 3001
packages/shared Types + pagination, money, slug utilities
docs/           ARCHITECTURE-BRIEF.md (deployment exercise)
```

## Commands

```bash
bun install
bun test                              # all workspace tests
bun run typecheck                     # tsc --noEmit in each package
bun run --filter '@interview/api' dev # API :3000
bun run --filter '@interview/web' dev # web :3001 (proxies /api/* → API)
```

## Conventions

- Import shared code as `@interview/shared`.
- API exports `app.fetch` for in-process tests; `Bun.serve` only when `import.meta.main`.
- Prefer minimal fixes; no JWT/OAuth libraries unless explicitly asked.
- Session auth: `Authorization: Bearer <token>` after `POST /login` — do **not** trust `x-user-id` / `x-user-role` from clients.
- Seed users live in `apps/api/src/data.ts`; passwords are interview fixtures only.

## Sharp edges (historical bugs)

| Area | Issue |
|------|--------|
| `paginate` | Page 1 offset must be `(page - 1) * pageSize`, not `page * pageSize`. |
| `applyDiscountPercent` | Should return price **after** discount, not the discount slice. |
| `auth.ts` | Was trusting spoofable headers; tokens used `Math.random()`. |
| `POST /login` | Must verify password before issuing a session. |
| Tests | Some tests only check `toBeDefined()` or `expect(true).toBe(true)` — tighten them. |
| CI | Workflow must use `oven-sh/setup-bun`, run on PRs, cache `~/.bun/install/cache`. |

## Testing tips

- API tests call `app.fetch(new Request(...))` — no network required.
- After auth changes, cover: bad password, bearer token on `/me`, admin-only `/admin/stats`, header spoofing rejected.

## What interviewers care about

1. `CLAUDE.md` (this file) — useful, accurate, not boilerplate.
2. Green `bun test` with improved assertions.
3. Working CI on push + PR.
4. At least two real security fixes in the API.
5. Honest tradeoffs in `docs/ARCHITECTURE-BRIEF.md`.

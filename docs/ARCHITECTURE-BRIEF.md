# Secure production architecture — test-interview monorepo

Proposed deployment for a small team shipping the Bun API (`apps/api`) and static web proxy (`apps/web`) with real accounts and sessions.

## Overview

```mermaid
flowchart LR
  user[User browser]
  cf[Cloudflare DNS and WAF]
  web[Web on Fly.io]
  api[API on Fly.io]
  pg[(Neon Postgres)]
  redis[(Upstash Redis)]
  sentry[Sentry]

  user --> cf
  cf --> web
  web -->|server-side /api proxy| api
  api --> pg
  api --> redis
  api --> sentry
  web --> sentry
```

**Choice:** [Fly.io](https://fly.io) for both apps, [Neon](https://neon.tech) for Postgres, [Upstash](https://upstash.com) Redis for sessions, [Cloudflare](https://cloudflare.com) in front for TLS/WAF/DDoS.

**Rejected for day 1:** raw VPS (more ops), Railway (fine but less control over regions/process model), Cloudflare Workers for API (Bun-native server fits Fly machines better without rewriting).

---

## 1. Hosting

| Component | Where | Why |
|-----------|--------|-----|
| **Web** | Fly.io app `interview-web`, 1–2 shared-cpu VMs in primary region | Serves static HTML + proxies `/api/*`; low traffic, easy deploy from monorepo |
| **API** | Fly.io app `interview-api`, 2+ VMs for burst | Bun HTTP server; horizontal scale when CPU/latency alerts fire |
| **Database** | Neon Postgres (serverless, branchable) | Users, products, audit fields; managed backups, connection pooling via Neon |
| **Sessions** | Upstash Redis | Survives API restarts and multi-instance deploys; TTL on session keys |

Monorepo CI builds two Docker images (or `fly deploy` per app directory) from the same repo; shared package compiled into each image.

**Tradeoff:** Fly + Neon + Upstash is three vendors but each removes a class of ops (VM networking, Postgres HA, Redis HA). A single PaaS (Railway) would be simpler billing but weaker WAF story without Cloudflare.

---

## 2. TLS and ingress

- **DNS** on Cloudflare (orange-cloud proxied).
- **TLS** terminated at Cloudflare edge (Full Strict to Fly origin certificates).
- **WAF / rate limits** on Cloudflare: login path `POST /login` capped (e.g. 10 req/min per IP), generic API rate limit, Bot Fight Mode on.
- **Origin:** Fly exposes HTTPS only; no public plain HTTP.
- **Web → API:** Browser hits `https://app.example.com`; web server proxies to internal Fly private network hostname `interview-api.internal:3000` (or public API URL with mTLS later). Avoid exposing API admin routes on a separate subdomain without IP allowlist if needed.

**Revisit day 90:** mutual TLS between web and API if API gains a public URL.

---

## 3. Secrets

| Secret | Storage | Delivery |
|--------|---------|----------|
| DB URL, Redis URL | Fly secrets + Neon/Upstash dashboards | Injected as env at runtime |
| Session signing key (if added) | Fly secrets | Rotate quarterly |
| Sentry DSN | Fly secrets | Non-sensitive but not in git |

- **Never** commit `.env`; use `fly secrets set` and GitHub Actions OIDC → Fly deploy token (short-lived, repo-scoped).
- **Rotation:** Neon supports credential rotation; Upstash token rotate with dual-write window; redeploy API/web after rotation.
- **Local dev:** `.env.example` only; developers pull from 1Password or `fly secrets` export for staging.

---

## 4. Sessions / auth

**Day 1 (production evolution of current API):**

- `POST /login` verifies password against Postgres (`bcrypt` or `argon2` hashes — not plaintext fixtures).
- Issue opaque random session ID (256-bit) stored in Redis: `session:{id}` → `{ userId, createdAt }` with TTL (e.g. 7 days, sliding on activity).
- Clients send `Authorization: Bearer <sessionId>`; API resolves from Redis only — **never** trust `x-user-id` / `x-user-role`.
- Logout = delete Redis key; password change = invalidate all user sessions.

**Day 90:** refresh tokens or httpOnly Secure SameSite cookies if moving to first-party cookie auth; consider MFA for admin accounts.

**Tradeoff:** Redis adds cost vs in-memory Map (current interview code) but required for multi-instance and deploy safety.

---

## 5. Error handling and error tracking

**User-facing:** JSON `{ error, code }` with stable codes; 5xx return generic message, no stack traces.

**Logging:** structured JSON logs (request id, route, status, duration) to Fly log shipping.

**Error tracking:** [Sentry](https://sentry.io) on API and web.

- **Why Sentry:** fast setup, good Bun/Node support, release tracking, alert rules without running OTel collectors on day 1.
- **Alerts:** new issue spike, 5xx rate > 1% for 5m, login 401→403 anomaly (possible attack), p95 latency > 2s.
- **PII scrubbing:** `beforeSend` hook strip `email`, `authorization`, cookies; use user id hash only; disable request body capture on `/login`.

**Day 90:** OpenTelemetry traces (Fly → Tempo/Honeycomb) if debugging latency across web proxy + API + DB.

---

## 6. CI/CD security

Pipeline (GitHub Actions, already Bun-based):

1. `checkout` → `setup-bun` → `bun install --frozen-lockfile` → `bun test` → `bun run typecheck`.
2. **Deploy** only from `main` after required checks pass; use GitHub Environments with protection rules.
3. **Credentials:** Fly API token in GitHub encrypted secrets; prefer OIDC federation over long-lived PATs where Fly supports it.
4. **Supply chain:** pin `oven-sh/setup-bun@v2` and `actions/checkout@v4` by SHA; Dependabot for Bun lockfile; no `curl | bash` in CI.
5. **Artifacts:** build Docker image in CI, push to Fly registry; deploy by image digest, not mutable `latest`.
6. **PRs:** run tests only; no production secrets on fork PR workflows (use `pull_request` with restricted secrets).

---

## 7. Day 1 vs day 90

| Day 1 | Day 90 |
|-------|--------|
| Fly + Neon + Redis sessions + Cloudflare WAF | Multi-region API if traffic warrants |
| Sentry + structured logs | OTel traces + SLO dashboards |
| bcrypt passwords, Redis sessions | MFA for admins, session revocation UI |
| Single Neon DB, daily backups | Read replicas, migration discipline |
| Manual security review on PRs | Automated dependency + container scanning |
| Rate limit login at edge | Account lockout + CAPTCHA on abuse |

**Explicitly deferred:** JWT/OAuth2, Kubernetes, HashiCorp Vault (overkill for team size), custom WAF rules beyond Cloudflare managed.

---

## Risks to revisit

- In-memory fixtures and plaintext passwords in interview code **must not** ship as-is.
- Web proxy forwards all headers — ensure browser never sets spoofable identity headers in production.
- Session fixation: regenerate session id on login.
- Admin route `/admin/stats` should be audited and optionally IP-restricted at edge.

This design prioritizes **safe defaults with low ops burden** over maximum flexibility — appropriate for a small team without a dedicated security group.

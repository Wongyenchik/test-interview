# Architecture exercise

> Replace this file (or add a new section below) with your proposed architecture. Diagrams welcome but not required — clear prose is fine.

## The ask

Imagine we want to deploy this `test-interview` monorepo to production:

- The **API** serves real users (low traffic at first, but we expect spiky bursts)
- The **web** frontend is publicly accessible
- The system handles real user accounts and sessions
- We're a small team — operations cost (both $ and ops burden) matters
- We do not have a dedicated security team

Propose a deployment architecture that we would feel safe putting in front of real users.

## What we want you to cover

At minimum, walk us through your thinking on:

1. **Hosting** — concretely, *where* does the API run, where does the web run, where does the database live? Bare VPS (OVH, Hetzner)? PaaS (Fly, Railway)? Cloudflare Workers? Pick something specific and defend it. Mention any platform tradeoffs you considered and rejected.
2. **TLS and ingress** — how traffic enters the system, who terminates TLS, whether you put anything (Cloudflare, a reverse proxy, a WAF) in front
3. **Secrets** — where they live, how they reach the app at runtime, how they rotate
4. **Sessions / auth** — how user sessions are persisted across restarts and across instances
5. **Error handling & error tracking** — how the app handles unexpected failures gracefully (what the user sees, what gets logged) **and** how *you* find out something broke in production. Sentry, Bugsnag, Better Stack, OpenTelemetry → pick one, explain why, and explain what you'd actually want alerts on. Bonus: how you'd avoid leaking PII into the error tracker.
6. **CI/CD security** — how a commit becomes a deployment without leaking credentials or enabling supply-chain attacks
7. **What you would do *differently* on day 1 vs. day 90** — what's worth doing now, what can wait

## How we'll grade it

We're not looking for a specific answer. We're looking for:

- You understand *why* each choice matters (not just "use Vault because it's secure")
- You name the tradeoffs you're making
- You flag the things you'd want to revisit
- You used the AI to pressure-test your own design

If you can finish the rest of the interview with 20 minutes left for this, that's enough — a one-page sketch with honest tradeoffs beats a 5-page document with no opinions.

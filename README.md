# test-interview

A small Bun monorepo we use during interviews. You'll work on this **live during a video call with us, driving Claude Code (or Codex / OpenCode)**.

The repo intentionally has rough edges. We're not testing whether you can write Bun from scratch — we're testing how you *direct an AI coding agent* to investigate, decide, and ship.

## What's in the repo

```
apps/
  api/      Bun HTTP server (products, login, admin stats)
  web/      Tiny static frontend that talks to the API via a proxy
packages/
  shared/   Types + utilities used by both apps
.github/
  workflows/ci.yml   CI pipeline
docs/
  ARCHITECTURE-BRIEF.md   The architecture exercise
```

## Prerequisites

- [Bun](https://bun.sh) ≥ 1.3
- One of: Claude Code, Codex, or OpenCode — installed and signed in
- A GitHub account if you want to push branches

## Setup

```bash
bun install
bun test           # run the test suite (some are failing — that's expected)
bun run --filter '@interview/api' dev      # start API on :3000
bun run --filter '@interview/web' dev      # start web on :3001
```

## What you'll do in the interview (~60–90 min)

We'll screen-share and watch you work. Talk us through your reasoning as you go — we care more about *how* you use the AI than the final diff size.

### 1. Bootstrap a `CLAUDE.md`
There is no `CLAUDE.md` in this repo. Add one that genuinely helps an AI agent (and a new human contributor) work here: what the stack is, how to run things, conventions to follow, sharp edges to avoid. We want to see your instinct for what belongs in one.

### 2. Get the test suite green
Run `bun test`. Several tests fail. Some are failing because the code is wrong. Some pass but **don't actually test anything useful** — flag those and improve them. Use the AI to triage, but you decide what's a real bug vs. a bad test.

### 3. Fix the CI workflow
`.github/workflows/ci.yml` exists but is broken in more than one way. Make it actually run our tests on every push and pull request, with reasonable caching. Push a branch and open a PR so we can see Actions succeed.

### 4. Find and fix the security issues
There are **at least two real security problems** in the API. We won't tell you where — find them with the agent, explain the risk, and fix them. Don't over-engineer (no JWT libraries needed for the fix).

### 5. Draft a secure deployment architecture
We don't actually deploy this repo, but we want to see how you'd reason about it. Fill in `docs/ARCHITECTURE-BRIEF.md` with a proposed architecture for shipping this monorepo to production *securely*. Use the AI to help you think through it. We care about the tradeoffs you surface, not the diagram polish.

## Rules of the road

- Use whichever AI agent you actually use day-to-day (Claude Code, Codex, OpenCode). Bring your own subscription for the interview — we'll cover it after if you're hired.
- It's fine (encouraged!) to ask the agent for help. It's also fine to push back on the agent when it's wrong — we want to see that.
- Talk through your prompts. Show us the prompts you tried, what you discarded, what worked.
- If you don't know something, say so and look it up *with* the agent. We hire for problem-solving and learning, not memorized syntax.

## What we're looking for

| Trait | How it shows up |
|---|---|
| **Drives AI well** | Clear prompts, good context-loading, knows when to take over manually |
| **Recognizes problems** | Spots bad tests, sees the security issue, doesn't just trust green CI |
| **Independent** | Picks tasks off the list, doesn't wait for us to spoon-feed |
| **Willing to learn** | Comfortable saying "I don't know — let me find out" |
| **Ships** | Working code, real commits, no half-finished diffs |

Good luck — have fun.

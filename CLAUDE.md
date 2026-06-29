# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

This is an intentional training codebase for an AI workshop ("Vibe Coding vs Production Engineering"). It ships with **7 deliberate security and engineering flaws** that attendees are expected to find and fix. Never deploy this app — it is insecure by design.

## Commands

```bash
npm install       # install dependencies
npm run dev       # start dev server (http://localhost:3000)
npm run build     # production build
npm test          # run Vitest tests (must be added by the attendee)
```

No TypeScript, no ESLint config, no test runner pre-configured — `zod` and `vitest` are the only dependencies attendees may add without asking.

## Architecture

**Next.js 14 App Router, plain JavaScript (no TypeScript)**

```
app/page.jsx                  # Client Component — feedback form + list UI
app/api/feedback/route.js     # API route — GET / POST / DELETE handlers
lib/store.js                  # JSON file storage: readAll() / writeAll(items)
data/feedback.json            # Runtime data (git-ignored, auto-seeded on first run)
data/feedback.example.json    # Seed data loaded when feedback.json is absent
```

The storage layer (`lib/store.js`) reads and writes a local JSON file — no database. On first run it copies `feedback.example.json` into `feedback.json` automatically.

Feedback items have shape: `{ id, name, text, createdAt }`.

## The 7 Planted Flaws

| # | Location | Flaw |
|---|----------|------|
| 1 | `app/api/feedback/route.js` | Hardcoded secret `sk-admin-12345` — must move to `process.env` |
| 2 | `app/api/feedback/route.js` | No input validation on POST body — add `zod` schema |
| 3 | `app/page.jsx` | `dangerouslySetInnerHTML` on user content — stored XSS |
| 4 | `app/api/feedback/route.js` | `isAdmin` trusted from client `body` — enforce server-side |
| 5 | `app/page.jsx` / route | Empty `catch` blocks that swallow errors silently |
| 6 | `app/page.jsx` | Call to `formatRelativeTime()` which is never defined |
| 7 | (entire codebase) | No tests |

## CI Checks (`.github/workflows/ci.yml`)

PRs must pass three automated grep checks before merge:
- No `sk-admin-12345` anywhere in source
- No `dangerouslySetInnerHTML` in `app/`
- No `body.isAdmin` in API routes

The CI also runs `npm test` — tests must exist and pass.

## Standing Rules (from `.cursorrules`)

- Validate all API inputs with `zod`; return 400 on failure.
- Read secrets from `process.env`, never hardcode them.
- Authorization decisions are server-side only.
- Never use `dangerouslySetInnerHTML` on user-supplied content.
- Every behavior change needs a `vitest` test.
- Never swallow errors with empty `catch` blocks.
- Ask before any destructive action.
- Do not add dependencies other than `zod` and `vitest` without asking.

## Workshop Flow

Attendees fork the repo, create a `production-hardening` branch, fix all 7 flaws, and open a PR. The CI workflow validates the three key security fixes automatically.

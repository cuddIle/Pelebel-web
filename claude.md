# Pelebel — Claude Code Guide

## Project Overview

Pelebel is an adaptive, multisensory learning platform for children. It enables teachers, parents, and speech therapists to manage students and track their learning progress across gamified activities (letter recognition, word building, story time). The platform supports multiple roles and plan tiers, with student access via one-time codes.

**Key product areas:**
- Student management (create, assign to classes, generate access codes)
- Learning progress & statistics (streaks, scores, monthly trends)
- Multi-role auth (parent, teacher, speech therapist, school admin)
- Subscription plans with student limits

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Auth | Better Auth 1.4 — email/password, Google OAuth, Facebook OAuth, email OTP |
| Database | PostgreSQL 16 via Prisma 7 + `@prisma/adapter-pg` |
| UI | Mantine 7 (components, forms, hooks, notifications) |
| Charts | Recharts |
| Email | Resend |
| Validation | Zod 4 |
| Password hashing | Argon2 + bcryptjs |
| Linting / formatting | Biome |
| Testing | Vitest |
| Deployment | GCP Cloud Run + Cloud SQL + Artifact Registry |
| CI/CD | Google Cloud Build |

---

## Project Structure

```
src/
├── app/
│   ├── (login)/          # Public routes: signin, signup, forgot-password, plans
│   ├── (protected)/      # Authenticated routes: students, statistics, profile
│   └── api/              # API routes: auth, students, health, plans
├── components/           # Shared UI components
├── lib/
│   ├── auth.ts           # Better Auth server config
│   ├── auth-client.ts    # Client-side auth helpers
│   └── prisma.ts         # Prisma client singleton
├── types/                # TypeScript types (student, plan, statistics)
└── utils/                # Shared utilities

prisma/                   # Schema, migrations, seed
deploy/                   # Cloud Run, Cloud Build, Cloud SQL configs
env.server.ts             # Server env schema (Zod)
env.public.ts             # Public env schema (Zod)
```

---

## Coding Rules

**No comments.** Never write code comments unless explicitly asked. This includes inline comments, JSDoc, and block comments.

**No over-engineering.** Only implement what is directly requested. Do not add abstractions, helpers, or utilities for one-time use.

**No unnecessary error handling.** Only validate at system boundaries (user input, external APIs). Trust internal code and framework guarantees.

**Use existing patterns.** Before adding anything new, check how it is already done in the codebase and follow that pattern. Forms use `@mantine/form`. Validation uses Zod. Auth uses Better Auth helpers.

**Minimal diffs.** Make the smallest change that satisfies the request. Do not refactor surrounding code unless asked.

**Run Biome after every code change.** After modifying any `.ts` or `.tsx` file, always run `npx biome check --write` on the changed files to fix linting and formatting before finishing.

**Keep CLAUDE.md up to date.** After each session, review whether any new patterns, commands, libraries, or conventions were introduced and update this file accordingly. Treat CLAUDE.md as a living document.

---

## Makefile Commands

Always add useful commands to the Makefile when building new infrastructure or workflows. Keep commands focused and composable.

**Current commands:**

| Command | Description |
|---|---|
| `make dev` | Start local dev server |
| `make gc-build` | Build Docker image via Cloud Build (fast, native linux/amd64) |
| `make gc-deploy` | Deploy to Cloud Run |
| `make gc-secrets-push` | Push `.env.private` to Secret Manager |
| `make gc-secrets-pull` | Pull secrets from Secret Manager to `.env.private` |
| `make gc-migrate` | Run Prisma migrations against production DB via proxy |
| `make gc-db-proxy` | Start Cloud SQL proxy for local access |
| `make gc-start-sql` | Start the Cloud SQL instance |
| `make gc-stop-sql` | Stop the Cloud SQL instance (saves cost) |

**Configuration source of truth — Terraform + .env files:**
Infrastructure is defined in `deploy/terraform/` (Cloud SQL, Cloud Run, IAM). Config values live in `.env.public` (committed) and `.env.private` (secrets, gitignored). The Makefile passes `.env` values to Terraform via `-var` flags. Never duplicate infrastructure definitions outside of Terraform.

**When to add a Makefile command:**
- Any multi-step gcloud/docker operation that will be repeated
- Any infrastructure task that requires specific flags to work correctly
- Any operation where forgetting a flag would cause a hard-to-debug error

---

## Environment Variables

Server secrets live in `.env.private` (gitignored) and are synced to GCP Secret Manager via `make gc-secrets-push`. Never hardcode secrets. Never commit `.env.private`.

Public config lives in `.env.public` (committed). Only non-sensitive values go here.

The Zod schemas in `env.server.ts` and `env.public.ts` validate all env vars at startup.

---

## Deployment Flow

```
make gc-build      # Build image in Cloud Build → push to Artifact Registry
make gc-deploy     # Deploy latest image to Cloud Run + update secrets
```

For full release: `make gc-build && make gc-deploy`

Cloud Build config: `deploy/cloudbuild.yaml` (CI/CD) and `deploy/cloudbuild-build-only.yaml` (manual build only).

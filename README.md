# Litr

> *Every drop counts. Every sale matters. Every loss must be accounted for.*

**Litr** is a multi-station fuel station operations platform consisting of a **Next.js web command center** (for station owners and managers), an **Expo / React Native mobile app** (for forecourt attendants and supervisors), and a **Supabase / Postgres backend** with strict Row Level Security (RLS) and server-side loss-prevention reconciliation.

## Project Status

- **Lifecycle State:** `APPROVED` (Owner-approved `development` & `staging` scope)
- **Baseline Version:** `0.1.0` (`HIGH / FULL`) — Digest: `561ae4cde3cbe0ef8f1896bc24c7018272da72da6aa33b6dbe37237e5de05035`
- **Development Lock:** `UNLOCKED` | **Deployment Lock:** `LOCKED` (until staging verification & production approval)

## Coordinated Project Records

| Document | Role |
|---|---|
| [security-baseline.yaml](security-baseline.yaml) | Canonical machine-readable security record (authority for status, locks, controls, gates, and approval) |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture, database domain model, trust boundaries, data flows, and material decisions |
| [SECURITY.md](SECURITY.md) | Human-readable security baseline, threat model, controls, supply chain, and reporting guidance |
| [GUI.md](GUI.md) | Framework-neutral Web & Mobile interface handoff, screen specs, capability matrix, and tokens |
| [client/README.md](client/README.md) | Verbatim brief storage and brief-to-build traceability checklist |

## Planned Workspace Structure (Not Yet Built)

```text
litr/
├── apps/
│   ├── web/            # Next.js App Router (Owner & Manager Dashboard)
│   └── mobile/         # Expo / React Native (Forecourt Attendant & Supervisor)
├── packages/
│   └── shared/         # Shared TypeScript types, Zod schemas, currency/unit formatters
├── supabase/
│   ├── migrations/     # SQL schema, RLS policies, shift-close RPCs, audit triggers
│   └── tests/          # Cross-tenant & cross-station RLS verification suite
├── client/             # Verbatim briefs and traceability checklist
├── security-baseline.yaml
├── ARCHITECTURE.md
├── SECURITY.md
└── GUI.md
```

## Setup & Commands

```bash
# Install workspace dependencies
npm install --legacy-peer-deps

# Run Next.js Web Command Center (http://localhost:3000)
npm run dev:web

# Run Expo / React Native Mobile App
npm run dev:mobile

# Verify TypeScript across shared, web, and mobile
npm run typecheck

# Production build for Web
npm run build:web
```

### Connecting Live Supabase (EU-West)
1. Copy `apps/web/.env.example` → `apps/web/.env.local` and `apps/mobile/.env.example` → `apps/mobile/.env`.
2. Add your Supabase project URL and `anon` key (never expose `service_role` in client env vars).
3. Push `supabase/migrations/202612090001_litr_core_schema.sql` via `npx supabase db push`.
4. Without env vars configured, both Web and Mobile run in **Local Preview Mode** with sample multi-station data.

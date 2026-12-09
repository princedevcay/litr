# Litr — System Architecture

- **Status:** `REVIEW_REQUIRED` (Pre-build Draft — `NOT BUILT`)
- **Baseline Reference:** [security-baseline.yaml](security-baseline.yaml) (`v0.1.0`, `HIGH / FULL`)
- **Owner:** Caleb Benjamin Akakpo (`princecaleb.dev`)

---

## 1. The Constraint & Design Relief

**Constraint:** Fuel station owners cannot reconcile pump meter sales, underground tank dips, and collected revenue per shift in real time, so stock variances and revenue leakages go undetected until profits are already eroded.

**Relief:** Litr unifies forecourt mobile capture and owner web oversight on a single multi-tenant Postgres database where **every shift close executes a server-side reconciliation** comparing:
1. **Pump dispensed volume** (`closing_meter - opening_meter`)
2. **Tank stock movement** (`opening_dip + deliveries - closing_dip`)
3. **Revenue collected** (`cash + mobile_money + card + credit` vs `dispensed_litres × unit_price`)

Any discrepancy beyond configured thresholds automatically raises a **Loss Prevention Variance Alert** and is recorded in an **append-only audit ledger**.

---

## 2. System Context & Components

| ID | Component | Exposure | Provider | Notes |
|---|---|---|---|---|
| `CMP-001` | Litr Web App (Next.js App Router) | `INTERNET` | Vercel (confirm in `DEC-001`) | Owner & Station Manager dashboard, daily reports, loss prevention, multi-station KPIs |
| `CMP-002` | Litr Mobile App (Expo / React Native) | `INTERNET` | Expo EAS / App Stores | Forecourt Attendant & Supervisor shift capture, pump meters, tank dips, delivery photos |
| `CMP-003` | Supabase Platform | `INTERNET` | Supabase | Managed Postgres with RLS, Auth (JWT + MFA), Private Storage, RPC/Edge Functions |
| `CMP-004` | GitHub Repo & CI/CD | `THIRD_PARTY` | GitHub Actions | Baseline validation, typecheck, RLS tests, secret/dependency scans, CycloneDX SBOM |

```mermaid
flowchart LR
  subgraph Users["Public Internet / Devices (TB-001)"]
    Owner["Owner / Manager (Browser)"]
    Staff["Attendant / Supervisor (iOS & Android)"]
  end

  subgraph Clients["Client Surfaces"]
    Web["CMP-001: Next.js Web App"]
    Mobile["CMP-002: Expo Mobile App"]
  end

  subgraph Backend["CMP-003: Supabase Platform (TB-002, TB-003)"]
    Auth["Supabase Auth (JWT + TOTP MFA)"]
    DB["Postgres + RLS + Shift RPCs + Audit Triggers"]
    Storage["Private Storage (Waybill & Dip Photos)"]
  end

  CI["CMP-004: GitHub Actions CI/CD (TB-004)"]

  Owner -->|HTTPS| Web
  Staff -->|HTTPS| Mobile
  Web -->|SSR Cookies + JWT| Auth
  Web -->|RLS Queries / RPC| DB
  Web -->|Signed URLs| Storage
  Mobile -->|SecureStore JWT| Auth
  Mobile -->|RLS Queries / RPC| DB
  Mobile -->|Signed URLs| Storage
  CI -->|Migrations & Deploys| Web
  CI -->|EAS Builds| Mobile
  CI -->|SQL Migrations| DB
```

---

## 3. Core Multi-Station Domain Model (Planned)

All tenant tables include `organization_id` (and `station_id` where station-scoped) with default-deny Postgres RLS enabled.

- **Tenancy & Access:** `organizations`, `stations`, `profiles`, `station_memberships` (`owner`, `manager`, `attendant`)
- **Station Assets:** `fuel_products` (Petrol/PMS, Diesel/AGO, LPG, Kerosene + effective `unit_price` history), `tanks` (capacity, product, reorder level), `pumps` / `nozzles` (linked to `tanks` and `fuel_products`)
- **Operations & Sales:**
  - `shifts` (`open`, `closed`, `reconciled`; closed shifts locked by DB trigger)
  - `pump_readings` (`opening_meter`, `closing_meter`, server-computed `litres_dispensed`, `expected_amount`)
  - `shift_payments` (`cash`, `mobile_money`, `card`, `credit`, `expenses_paid_out`)
  - `tank_dips` (`opening_dip_litres`, `closing_dip_litres`, optional dip-sheet photo path)
  - `fuel_deliveries` (supplier, waybill number, ordered vs received litres, offloading tank, waybill photo path)
- **Loss Prevention & Governance:**
  - `shift_reconciliations` (server-computed `pump_vs_tank_variance_litres`, `cash_variance_amount`, `severity`: `ok | warning | critical`, `status`: `open | investigated | resolved`)
  - `variance_adjustments` (append-only owner-approved explanations/adjustments; never overwrites original shift data)
  - `audit_logs` (append-only actor, action, table, record_id, old/new summary, timestamp)

---

## 4. Trust Boundaries & Data Flows

| Boundary | From → To | Enforcement |
|---|---|---|
| `TB-001` | Public Internet → Web & Mobile | TLS 1.2+, CSP/HSTS headers, rate limits |
| `TB-002` | Web (`CMP-001`) → Supabase (`CMP-003`) | `@supabase/ssr` HttpOnly cookies, JWT verification, Postgres RLS |
| `TB-003` | Mobile (`CMP-002`) → Supabase (`CMP-003`) | Expo SecureStore JWTs, Postgres RLS, signed storage URLs |
| `TB-004` | CI/CD (`CMP-004`) → Hosting & DB | Protected `main` branch, SHA-pinned actions, manual production approval |

Key flows (`FLW-001` through `FLW-004`):
1. **Auth (`FLW-001`):** Short-lived JWTs (≤1h) + rotating refresh tokens; Owner TOTP MFA.
2. **Shift & Stock Submission (`FLW-002`):** Idempotent RPCs validate inputs, verify `closing_meter >= opening_meter`, compute litres/revenue/variance server-side, lock closed shifts, and append to `audit_logs`.
3. **Evidence Photos (`FLW-003`):** Validated image/PDF ≤5MB stored privately under `{org_id}/{station_id}/...`, accessed only via short-lived signed URLs.
4. **Reporting & Exports (`FLW-004`):** RLS-scoped Postgres views/RPCs power daily sales reports, multi-station KPIs, and audited CSV exports.

---

## 5. Open Architecture Decisions

| ID | Decision | Blocking? | Proposed Default |
|---|---|---|---|
| `DEC-001` | Hosting & Supabase database region | **Yes** | Vercel (Web), Expo EAS (Mobile), Supabase EU-West (low latency to Ghana) |
| `DEC-002` | NPA Ghana regulatory applicability & retention | **Yes** | 7-year immutable ledger; owner to confirm `APPLICABLE` or `NOT_APPLICABLE` |
| `DEC-003` | Default currency & variance alert thresholds | No | `GHS` default (per-org configurable); alert if volume variance > `0.5%` or cash variance > `GHS 50` |

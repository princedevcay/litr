# Litr — Security Baseline Summary

> **Authority Notice:** [security-baseline.yaml](security-baseline.yaml) is the canonical machine-readable record for status, approval state, scope, locks, controls, gates, and evidence. This document is the human-readable view of the same facts.

- **Project:** Litr (`PRJ-LITR-001`)
- **Baseline Version:** `0.1.0` (Schema `2.3`)
- **Risk Tier / Mode:** `HIGH` / `FULL`
- **Lifecycle Status:** `REVIEW_REQUIRED` (`approval.decision: PENDING`)
- **Development Lock:** `LOCKED` | **Deployment Lock:** `LOCKED`
- **Proposed Approval Scope:** `development`, `staging`
- **Assurance Targets (Skill Policy):** OWASP ASVS `L2`, SLSA Build `L2`, SLSA Source `L3`
- **Record Digest (Pre-approval):** `833163fdc22b8943dbe0667d31f9b3620609d8c177be55b1412b8428dea9facf`
- **Validation Status:** `PASS (lint): 0 error(s), 0 warning(s)` via `validate_baseline.py --strict-warnings`

> [!IMPORTANT]
> This baseline is at `REVIEW_REQUIRED`. All controls are currently `PLANNED` (or `NOT_APPLICABLE` for `AI_AGENT`), and all gates/evidence are `NOT_YET_BUILT`. No verification or conformance claim is made until controls are implemented and backed by `PASSED` evidence.

---

## 1. Threat Summary

| ID | Threat Scenario | Likelihood | Impact | Controls | Residual |
|---|---|---|---|---|---|
| `THR-001` | Cross-tenant or cross-station data leak/mutation | Medium | Critical | `CTL-AUTHZ-001`, `CTL-API-001` | Low |
| `THR-002` | Insider backdating or editing closed pump/dip/cash records | High | High | `CTL-AUTHZ-001`, `CTL-INP-001`, `CTL-LOG-001` | Low |
| `THR-003` | Account takeover via weak passwords, brute force, or stolen JWTs | Medium | High | `CTL-AUTH-001`, `CTL-SESS-001` | Low |
| `THR-004` | Malicious/oversized waybill uploads or unauthorized bucket access | Medium | Medium | `CTL-FILE-001`, `CTL-AUTHZ-001` | Low |
| `THR-005` | XSS, clickjacking, or leaked `service_role` keys in client bundles | Low | High | `CTL-FE-001`, `CTL-SEC-001`, `CTL-CFG-001` | Low |
| `THR-006` | Compromised dependency, leaked secret, or unreviewed build | Medium | High | `CTL-SC-001`, `CTL-SEC-001`, `CTL-DEP-001` | Low |
| `THR-007` | Duplicate shift race conditions, unhandled errors, or unencrypted paths | Medium | Medium | `CTL-ERR-001`, `CTL-API-001`, `CTL-CRY-001`, `CTL-DATA-001` | Low |
| `THR-008` | DB outage, bad migration, or credential compromise losing financial history | Low | High | `CTL-REC-001`, `CTL-DEP-001` | Low |
| `THR-009` | Building or deploying without explicit owner approval or baseline drift | Medium | High | `CTL-GOV-001` | Low |

---

## 2. Controls Across All 18 Domains

| Control ID | Domain | Status | Core Requirement |
|---|---|---|---|
| `CTL-AUTH-001` | `AUTH` | `PLANNED` | Supabase Auth, ≥12-char passwords, rate-limited auth, TOTP MFA for Owners |
| `CTL-AUTHZ-001` | `AUTHZ` | `PLANNED` | Default-deny Postgres RLS by `organization_id` + `station_memberships`; server-side checks |
| `CTL-SESS-001` | `SESSION` | `PLANNED` | ≤1h JWTs + rotating refresh tokens; `@supabase/ssr` HttpOnly cookies (web), Expo SecureStore (mobile) |
| `CTL-INP-001` | `INPUT` | `PLANNED` | Zod + Postgres constraints (`closing >= opening`), parameterized queries, DB trigger locking closed shifts |
| `CTL-API-001` | `API` | `PLANNED` | Explicit contracts, idempotency keys on shift close/delivery, server-side variance math, rate limits, CORS |
| `CTL-FILE-001` | `FILE` | `PLANNED` | JPEG/PNG/WebP/PDF ≤5MB, magic-byte check, private org/station Storage bucket, short-lived signed URLs |
| `CTL-FE-001` | `FRONTEND` | `PLANNED` | Strict CSP, `X-Frame-Options: DENY`, no untrusted HTML sinks, `service_role` never in public bundles |
| `CTL-CRY-001` | `CRYPTO` | `PLANNED` | TLS 1.2+ in transit, Supabase AES-256 at rest, CSPRNG UUIDs |
| `CTL-SEC-001` | `SECRETS` | `PLANNED` | Secrets only in platform managers; CI secret scanning; scrubbed logs |
| `CTL-CFG-001` | `CONFIG` | `PLANNED` | Separate dev/staging/prod Supabase projects, debug off in prod, secure headers |
| `CTL-DATA-001` | `DATA` | `PLANNED` | PII minimization, table classification, 7-year ledger retention, encrypted backups |
| `CTL-ERR-001` | `ERROR_HANDLING` | `PLANNED` | Fail-closed auth/RLS errors, safe client messages with correlation IDs, timeouts |
| `CTL-LOG-001` | `LOGGING` | `PLANNED` | Append-only Postgres `audit_logs` on shift close, price changes, deliveries, adjustments, role changes |
| `CTL-SC-001` | `SUPPLY_CHAIN` | `PLANNED` | Committed lockfiles, HIGH/CRITICAL vuln gate, CycloneDX SBOM, SHA-pinned CI actions |
| `CTL-DEP-001` | `DEPLOY` | `PLANNED` | Protected `main` branch, required CI checks, manual owner approval for production |
| `CTL-REC-001` | `RECOVERY` | `PLANNED` | Daily encrypted backups + production PITR, staging restore drill, revocation & rollback runbooks |
| `CTL-AI-001` | `AI_AGENT` | `NOT_APPLICABLE` | No LLM, AI model, or autonomous agent in MVP (`ai_capability: false`) |
| `CTL-GOV-001` | `GOVERNANCE` | `PLANNED` | Explicit owner approval of baseline digest before implementation or deployment |

---

## 3. Gates & Supply Chain

- **Blocking Gates (`NOT_YET_BUILT`):** `GATE-001` (Pre-implementation approval), `GATE-002` (PR security, RLS, secret & dependency scans), `GATE-003` (Build provenance & CycloneDX SBOM), `GATE-004` (Pre-deploy staging check & owner approval).
- **Supply Chain:** Lockfiles required; Dependabot/Renovate weekly updates; HIGH/CRITICAL vulnerabilities block merge; 7-day remediation SLA for Critical/High; CycloneDX SBOM + GitHub Actions SLSA Build L2 provenance.
- **Standards Crosswalk Coverage (`standards_coverage.py`, verified `2026-10-02`):** Overall `99.4%` of 80 items (`99.4%` of 77 PRIMARY-source items). Standards mappings indicate which topics this baseline addresses, not a conformance or certification claim.

## 4. Regulatory Context

- **Ghana Data Protection Act, 2012 (Act 843):** `APPLICABLE` (staff accounts and shift logs).
- **National Petroleum Authority (NPA) Ghana:** `NOT_ASSESSED` — **Approval blocker (`DEC-002`)**; owner must confirm applicability before approval.
- **PCI DSS:** `NOT_APPLICABLE` — Litr MVP records payment totals for reconciliation only and never processes or stores card data.

## 5. Vulnerability Reporting

Report suspected security issues privately to `security@princecaleb.dev`. Do not open public issues for unpatched vulnerabilities.

# Litr — Interface & UI Handoff (`GUI.md`)

- **Status:** `REVIEW_REQUIRED` (Pre-build Contract — all capabilities currently `NOT BUILT`)
- **Surfaces:** Web App (`CMP-001`, Owner & Station Manager) and Mobile App (`CMP-002`, Attendant & Supervisor)
- **Authority:** Backend contracts, RLS policies, and financial reconciliation formulas are owned by [ARCHITECTURE.md](ARCHITECTURE.md) and [security-baseline.yaml](security-baseline.yaml).

---

## 1. Hard Interface Boundary

UI implementers (Web & Mobile) may design presentation, layout, and local UX interactions within approved tokens and contracts. UI implementers **must never silently**:
- trust client-side role checks or infer authorization from hidden UI controls;
- compute authoritative litres dispensed, expected revenue, or stock variance only on the client (display previews are fine, but Postgres RPCs are the source of truth);
- allow editing or deleting closed shifts, past pump readings, or audit logs;
- expose `SUPABASE_SERVICE_ROLE_KEY` or other secrets in client bundles;
- reinterpret a mock or static screen as a `WORKING` capability.

---

## 2. Capability Matrix (Truthful Pre-Build State)

| Capability | Surface / Route | Allowed Roles | Backend Dependency | State Coverage | Status | Next Step |
|---|---|---|---|---|---|---|
| Sign In & Owner MFA | Web `/login`, Mobile `Auth/Login` | All authenticated | Supabase Auth (`FLW-001`) | Loading, Error, Session-expired | `NOT BUILT` | Unlock `GATE-001`, scaffold auth |
| Multi-Station Overview | Web `/dashboard` | Owner, Manager (scoped) | `station_kpis` view (`FLW-004`) | Loading, Empty, Error | `NOT BUILT` | Build after DB schema + RLS |
| Station & Pump Setup | Web `/stations`, `/stations/[id]` | Owner (write), Manager (read) | `stations`, `tanks`, `pumps`, `fuel_products` | Loading, Empty, Validation, Confirm | `NOT BUILT` | Build org/station CRUD |
| Fuel Sales & Shift Log | Web `/shifts`, Mobile `Tabs/Shift` | Owner, Manager, Attendant (own) | `open_shift` / `close_shift` RPC (`FLW-002`) | Loading, Offline draft, Error, Locked | `NOT BUILT` | Build shift RPC + UI |
| Pump Meter Capture | Mobile `Shift/Pumps`, Web `/pumps` | Attendant, Manager, Owner | `pump_readings` (`FLW-002`) | Validation (`closing >= opening`), Error | `NOT BUILT` | Build meter entry form |
| Fuel Stock & Deliveries | Web `/stock`, Mobile `Tabs/Stock` | Manager, Owner | `tank_dips`, `fuel_deliveries`, Storage (`FLW-003`) | Loading, Empty, Upload progress, Error | `NOT BUILT` | Build dip/delivery + upload |
| Loss Prevention & Alerts | Web `/loss-prevention`, Mobile `Tabs/Alerts` | Owner, Manager (scoped) | `shift_reconciliations`, `variance_adjustments` | Empty (zero alerts), Warning/Critical states | `NOT BUILT` | Build reconciliation engine |
| Daily Sales Reports | Web `/reports` | Owner, Manager (scoped) | `daily_sales_summary` RPC + CSV export (`FLW-004`) | Loading, Empty, Date filters, Export | `NOT BUILT` | Build report views + export |
| Staff & Roles | Web `/team` | Owner | `station_memberships`, invite flow | Loading, Empty, Role-change confirm | `NOT BUILT` | Build team invite & scoping |

---

## 3. Navigation & Screen Specifications

### Web App Shell (Desktop + Tablet/Mobile Responsive)
- **Layout:** Left collapsible sidebar (240px desktop, drawer on `<1024px`) + top bar with **Station Switcher** ("All Stations" for Owners, assigned station(s) for Managers), date-range selector, active variance alert badge, and account/sign-out menu.
- **Primary Nav:** Overview (`/dashboard`), Stations & Pumps (`/stations`), Shifts & Sales (`/shifts`), Fuel Stock (`/stock`), Loss Prevention (`/loss-prevention`), Daily Reports (`/reports`), Team (`/team`), Settings (`/settings`).
- **Global Feedback:** Non-blocking toast region (`aria-live="polite"`) + persistent red/amber banner if critical unresolved variances exist.

### Mobile App Shell (Forecourt-First — Based on `client/references/2026-12-09-litr-mobile-ui-mockup.jpg`)
- **Branding Rule:** Use **Litr** exclusively across all screens, headers, splash/login screens, and metadata. Omit the `PETROTRACK` subtitle shown in the reference mockup (use `Litr` / `Fuel Station Management` only).
- **Top Bar:** Litr dual-tone cyan/amber droplet mark + `Litr` wordmark (left), notification bell + profile avatar (right).
- **Bottom Tabs (5):** `Home` (Live Pump Monitoring & Today's Sales), `Pumps` (Pump detail & meter readings), `Tanks` (Fuel Stock, capacity rings, Manual Dip vs Digital ATG, `Log Manual Dip` & `Fuel Delivery Received` actions), `Sales` (Daily Shift Summary, Payment Methods donut for Cash / Card-POS / Mobile Pay, Shift Reconciliation, Recent Transactions), `Reports` (Loss Prevention & Analytics, Variance Alert, Fuel Loss Prevention status, Discrepancy Checks, 7-day Daily Sales vs Dip Inventory dual-line chart, Leak & Fraud Detection, `Generate Station Report` CTA).
- **Secondary Operational Flows (from `2026-12-09-litr-mobile-ui-mockup-2.jpg`, mirrored on Web):**
  1. **Attendants & Shifts:** Active shift banner (`Day 06:00–14:00`, on-duty count), Attendant Performance & Allocation List (assigned pumps, sales, litres, payment split, `Reconciled ✓` / `Active`), and Shift Handover & Cash-Up (`Total Cash Handover`, `Variance Check`, `Next Shift`, `Approve Handover & End Shift` CTA).
  2. **Fuel Deliveries & Logistics:** Incoming Delivery en-route banner (tanker truck #), Delivery Logs (supplier, truck #, tank, litres), ATG Verification (pre-delivery, post-delivery, net gained, variance % within tolerance), Delivery Manifest Detail (waybill #, temp °C, density g/cm³, `Received & Verified ✓`), and `Log New Fuel Delivery` CTA.
  3. **Live Transaction Ledger:** Search + filter chips (`All Pumps`, `PMS`, `AGO`, `Payment: All`), daily summary strip (sales count, avg sale, total), Live Transaction Stream (`Tx #`, timestamp, pump/product, litres @ unit price, payment method), and `Export Transaction CSV / PDF` CTA.
  4. **Alerts & Discrepancy Center:** Active & critical alert counts, color-bordered alert banners (Low Fuel Stock Warning, Morning Dip Review, Water Sensor Check, Unrecorded Flow Check), Critical Threshold Watch (water level, temperature shift), Loss Audit Summary (`Unexplained loss: 0.00%`), and `Run Audit & Generate Report` CTA.
  5. **Price & Pump Settings (from `2026-12-09-litr-mobile-ui-mockup-3.jpg`, Owner-only write):** Fuel Price Management per product (`PMS`, `AGO`, `DPK`) with `Quick Update` and scheduled effective time (e.g. `00:00`), Pump Meter Totalizers comparing Electronic vs Mechanical readings & variance, and `Update Fuel Prices` / `Calibrate Nozzle Meters` actions.
  6. **Shift Handover Checklist:** 3-KPI shift summary (`Attendants On-Duty`, `Total Shift Sales`, `Variance`) + pre-close verification checklist (`Meter readings recorded ✓`, `Cash count verified ✓`, `POS receipts matched ✓`) before `Approve Handover & End Shift`.
- **Design Priority:** Large touch targets (≥48dp), crisp high-contrast tabular numbers on deep navy cards, numeric keypad input for meter/dip numbers, and clear offline-queue indicator when forecourt signal drops.

### Core Screen States (Required on Every Data Screen)
- **Loading:** Skeleton placeholders matching card/table geometry (no layout shift).
- **Empty:** Actionable empty state (e.g., *"No stations yet — add your first station and underground tanks"*).
- **Error:** Recoverable error banner with correlation ID and Retry button (never raw SQL/stack traces).
- **Unauthorized / Session Expired:** Clear redirect to `/login` preserving return path, or `403` panel when a Manager/Attendant visits an Owner-only route.
- **Closed Shift Locked State:** Read-only badge (`Reconciled ✓` / `Locked`) with disabled inputs; Owners can append a `Variance Adjustment` note with confirmation modal.

---

## 4. Design Tokens (Aligned to Uploaded Mockup Reference)

*Visual direction from [2026-12-09-litr-mobile-ui-mockup.jpg](client/references/2026-12-09-litr-mobile-ui-mockup.jpg): Dark navy-slate command UI shared across Web and Mobile, dual-tone cyan/amber fuel droplet mark, luminous status rings, and high-contrast tabular numerals.*

- **Color Roles (Dark Command Default):**
  - `bg.canvas`: `#07111F` | `bg.surface`: `#101E33` | `bg.surfaceElevated`: `#152742`
  - `text.primary`: `#F8FAFC` | `text.secondary`: `#94A3B8` | `text.muted`: `#64748B`
  - `brand.cyan`: `#0EA5E9` / `#22D3EE` (Primary CTA, PMS Petrol, active tab, sales trend line)
  - `brand.amber`: `#F59E0B` (AGO Diesel, medium stock warning, active shift, dip drawdown line)
  - `product.dpk`: `#60A5FA` (DPK Kerosene)
  - `status.ok`: `#10B981` (Emerald — Dispensing, Optimal, Reconciled, Protected)
  - `status.warning`: `#F59E0B` (Amber — Maintenance, Reorder soon, Active shift)
  - `status.critical`: `#EF4444` (Crimson — Variance alert, Unauthorized nozzle activity)
  - `border.subtle`: `#1E3350` | `focus.ring`: `#38BDF8` (2px offset outline)
- **Typography:**
  - UI Sans: `Inter` / system sans; Numeric / Meter Readings: `tabular-nums` (`Inter` with `font-variant-numeric: tabular-nums` or `JetBrains Mono`) so litre and currency columns align cleanly.
- **Spacing & Radii:** 4px base grid (`4, 8, 12, 16, 24, 32`); radii `10px` inputs/buttons, `14px` cards, `9999px` status pills.
- **Accessibility:** WCAG AA contrast (≥4.5:1 body, ≥3:1 large/UI), full keyboard navigation on web, visible focus rings, semantic landmarks (`<nav>`, `<main>`, `<table>`), and `prefers-reduced-motion` support.

# Litr — Client Files & Brief Checklist

## Stored Files

| File | Source | Date | Notes |
|---|---|---|---|
| [2026-12-09-initial-brief.md](brief/2026-12-09-initial-brief.md) | Caleb (chat) | 2026-12-09 | Verbatim product brief, name selection (`Litr`), stack, and multi-station scope |
| [2026-12-09-litr-mobile-ui-mockup.jpg](references/2026-12-09-litr-mobile-ui-mockup.jpg) | Caleb (chat upload) | 2026-12-09 | Visual brand identity (Litr cyan/amber droplet logo), dark navy UI theme, 5-tab mobile layout, and 4 core screens (Pump Monitoring, Fuel Stock & Tanks, Sales & Daily Shift Summary, Loss Prevention & Analytics) |
| [2026-12-09-litr-mobile-ui-mockup-2.jpg](references/2026-12-09-litr-mobile-ui-mockup-2.jpg) | Caleb (chat upload) | 2026-12-09 | 4 additional operational screens: Attendants & Shifts (handover & cash-up), Fuel Deliveries & Logistics (waybill, temp/density, ATG verification), Live Transaction Ledger (filters + CSV/PDF export), and Alerts & Discrepancy Center (reorder warnings, dip review, water/temp threshold watch, automated inventory audit) |
| [2026-12-09-litr-mobile-ui-mockup-3.jpg](references/2026-12-09-litr-mobile-ui-mockup-3.jpg) | Caleb (chat upload) | 2026-12-09 | Clean `Litr • FUEL STATION MANAGEMENT` branding; adds **Price & Pump Settings** (scheduled price changes, Quick Update, Electronic vs Mechanical Pump Meter Totalizers, `Calibrate Nozzle Meters`), Shift Handover Checklist, and refined color-bordered Alerts & Audit Center with Loss Audit Summary |
| [2026-12-09-branding-update.md](brief/2026-12-09-branding-update.md) | Caleb (chat) | 2026-12-09 | Remove `PetroTrack` from the app build; use **Litr** exclusively |

## Brief Traceability Checklist

| # | Brief Item | Target Surface | Status | Notes |
|---|---|---|---|---|
| 1 | Fuel Sales Management | Web + Mobile | Partly | UI + CSV export + shift payment breakdown + Postgres schema built; connect Supabase env vars for live persistence |
| 2 | Pump Monitoring | Web + Mobile | Partly | Live pump status 2×2 grid, hourly flow, electronic vs mechanical totalizers + schema built |
| 3 | Fuel Stock Management | Web + Mobile | Partly | Tank capacity rings, manual dip modal, ATG verification, fuel deliveries + schema built |
| 4 | Daily Sales Reports | Web (+ Mobile summary) | Partly | Daily shift summary, payment donut, live transaction ledger + CSV export built |
| 5 | Business Performance Monitoring | Web | Partly | Multi-station fleet switcher & performance table built |
| 6 | Loss Prevention | Web + Mobile | Partly | Server-side `close_shift_and_reconcile` RPC, immutable ledger triggers, 7-day Sales vs Dip chart, Alerts & Audit Center built |
| 7 | Web App (Next.js) | Web | Built | All 7 routes compiled & verified with `next build` + `tsc --noEmit` |
| 8 | Mobile App (Expo / React Native) | Mobile | Built | All 5 tabs (`Home`, `Pumps`, `Tanks`, `Sales`, `Reports`) + SecureStore Supabase client verified with `tsc --noEmit` |
| 9 | Multi-Station Support | Web + Mobile + DB | Partly | Multi-station switcher + org/station RLS policies in SQL migration built; live Supabase project linking pending |

## Additions (Not in Original Brief)

- Pre-build Secure by Design baseline (`security-baseline.yaml`, `SECURITY.md`, `ARCHITECTURE.md`, `GUI.md`) per workspace standard (`opskeep-elliot-design`).
- Offline-resilient shift draft queue on Mobile (proposed for poor forecourt connectivity; subject to owner review).
- Delivery waybill / dip-sheet photo attachment support (proposed for audit evidence; subject to owner review).

# PayoutCheck

Order-by-order payout audit for small restaurants (1–5 outlets) selling on
Swiggy/Zomato. Upload a settlement CSV and get every deduction that does not
match the contract — with order IDs and amounts — as a dispute-ready list.

**Privacy first:** the file is processed entirely in the browser (or locally via
the CLI). It is never uploaded to a server. No customer phone numbers needed.

## What it checks
1. Commission charged above the contract rate
2. Ads/promo deductions with no opt-in
3. Refund chargebacks on delivered orders
4. Cancellation charges when the restaurant did not cancel
5. Packaging fee above the expected amount (e.g. charged twice)
6. GST on fees that does not match the fee base (recalculation)
7. Duplicate order rows

## Quick start
```bash
node --test                                  # run the test suite
node src/cli.mjs data/sample-settlement.csv  # audit the synthetic sample
npm run serve                                # open the web demo locally
```
Sample data in `data/` is **synthetic and labelled** — not a real restaurant.

## CSV format
Headers (snake_case): `order_id, platform, status, gross, commission, ads,
refund, cancellation_charge, restaurant_cancelled, packaging_fee,
packaging_fee_expected (optional), gst_on_fees, payout`.
See `docs/DATA-FORMAT.md` for platform export mapping notes.

## Offer (validation stage)
Manual audit of last month: **₹999, refunded if exceptions found are under
₹999**. If the outlet continues: ₹999/outlet/month. This is an audit aid,
not tax filing or tax advice; GST items are flagged for CA review.

## Project layout
- `src/audit.mjs` — pure, dependency-free audit engine (browser + Node)
- `src/cli.mjs` — command-line audit
- `index.html` — responsive web demo (mobile/tablet/laptop/PC)
- `test/` — unit tests for every check
- `data/` — synthetic sample settlement
- `docs/` — data format, deployment, privacy & security
- `.github/workflows/ci.yml` — CI on Node 20 and 22

## Status
Validation build (Dec 2026). Settlement export formats vary by platform, city
and contract; first audits are manual for this reason.

## Update 27 Dec 2026
First 3 reports free (up to 90-day window each), account/login concept, Swiggy/Zomato Excel upload mapping, tutorial + platform two-link model. See docs/PLATFORM-REPORTS-AND-PRODUCT.md. Tests: 15 pass.

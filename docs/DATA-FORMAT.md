# Data format
One row per order. Amounts in INR, plain numbers (₹ and commas are tolerated).
| Column | Meaning |
|---|---|
| order_id | Platform order ID (used for duplicate detection + disputes) |
| platform | Swiggy / Zomato |
| status | delivered / cancelled / other |
| gross | Gross order value before deductions |
| commission | Commission charged |
| ads | Ads/promo deduction |
| refund | Refund chargeback |
| cancellation_charge | Cancellation fee charged |
| restaurant_cancelled | Yes/No — did the restaurant cancel? |
| packaging_fee | Packaging fee charged |
| packaging_fee_expected | Optional per-row expected packaging fee |
| gst_on_fees | GST charged on platform fees |
| payout | Net payout for the order |
Config defaults (contract commission 20%, GST on fees 18%, packaging ₹10,
ads opt-in = No, tolerance ₹1) live in `DEFAULT_CONFIG` in `src/audit.mjs`
and must be set per outlet contract before a real audit.

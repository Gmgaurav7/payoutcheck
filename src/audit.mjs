// PayoutCheck audit engine — pure, dependency-free, runs in browser and Node.
// Money values are INR numbers. All checks are deterministic and unit-tested.

export const DEFAULT_CONFIG = Object.freeze({
  contractCommissionRate: 0.20, // 20% of gross
  gstRateOnFees: 0.18,          // GST charged on platform fees
  packagingFeePerOrder: 10,     // expected packaging fee per order (INR)
  adsOptIn: false,              // restaurant opted in to ads/promo deductions?
  toleranceInr: 1,              // ignore rounding differences <= this
});

const num = (v) => {
  const n = Number(String(v ?? '').replace(/[₹,\s]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const truthy = (v) => ['yes','true','1','y'].includes(String(v ?? '').trim().toLowerCase());
const round2 = (n) => Math.round(n * 100) / 100;

/** Minimal RFC-4180-style CSV parser (quotes, commas, CRLF). Returns array of objects keyed by header. */
export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  const src = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') { if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? '').trim()])));
}

/**
 * Audit settlement rows.
 * Row fields (snake_case): order_id, platform, status, gross, commission, ads,
 * refund, cancellation_charge, restaurant_cancelled, packaging_fee,
 * packaging_fee_expected (optional), gst_on_fees, payout.
 */
export function auditOrders(rows, config = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const exceptions = [];
  const seen = new Set();
  const add = (type, row, amount, detail) => {
    if (amount > cfg.toleranceInr) exceptions.push({
      type, orderId: row.order_id || '(missing)', platform: row.platform || '',
      amount: round2(amount), detail,
    });
  };

  for (const row of rows) {
    const gross = num(row.gross), commission = num(row.commission), ads = num(row.ads);
    const refund = num(row.refund), cancel = num(row.cancellation_charge);
    const packaging = num(row.packaging_fee), gst = num(row.gst_on_fees);
    const status = String(row.status || '').trim().toLowerCase();

    // Duplicate order rows: flag total deductions on every repeat occurrence.
    const id = String(row.order_id || '').trim();
    if (id && seen.has(id)) {
      add('duplicate_order', row, commission + ads + refund + cancel + packaging + gst,
        `Order ${id} appears more than once; deductions on the repeat row flagged.`);
      continue; // do not double-flag the repeat row under other checks
    }
    if (id) seen.add(id);

    // 1. Commission above contract rate
    const expectedCommission = gross * cfg.contractCommissionRate;
    add('commission_above_contract', row, commission - expectedCommission,
      `Commission ₹${commission} vs contract ${(cfg.contractCommissionRate * 100).toFixed(1)}% of ₹${gross} = ₹${round2(expectedCommission)}.`);

    // 2. Ads / promo without opt-in
    if (!cfg.adsOptIn) add('ads_without_optin', row, ads,
      `Ads/promo deduction ₹${ads} with no opt-in on record.`);

    // 3. Refund chargeback on a delivered order
    if (status === 'delivered') add('refund_on_delivered', row, refund,
      `Refund ₹${refund} charged although order status is delivered.`);

    // 4. Cancellation charge when restaurant did not cancel
    if (!truthy(row.restaurant_cancelled)) add('cancellation_charge_not_restaurant', row, cancel,
      `Cancellation charge ₹${cancel} although restaurant_cancelled is not Yes.`);

    // 5. Packaging fee above expected (double-charge etc.)
    const expectedPackaging = row.packaging_fee_expected !== undefined && row.packaging_fee_expected !== ''
      ? num(row.packaging_fee_expected) : cfg.packagingFeePerOrder;
    add('packaging_fee_excess', row, packaging - expectedPackaging,
      `Packaging fee ₹${packaging} vs expected ₹${expectedPackaging}.`);

    // 6. GST on fees recalculation
    const feeBase = commission + ads + packaging + cancel;
    const expectedGst = feeBase * cfg.gstRateOnFees;
    add('gst_on_fees_mismatch', row, gst - expectedGst,
      `GST on fees ₹${gst} vs ${(cfg.gstRateOnFees * 100).toFixed(0)}% of fee base ₹${round2(feeBase)} = ₹${round2(expectedGst)}.`);
  }

  const byType = {};
  for (const e of exceptions) {
    byType[e.type] ??= { count: 0, amount: 0 };
    byType[e.type].count++; byType[e.type].amount = round2(byType[e.type].amount + e.amount);
  }
  return {
    exceptions,
    summary: {
      ordersChecked: rows.length,
      exceptionCount: exceptions.length,
      totalExceptionAmount: round2(exceptions.reduce((s, e) => s + e.amount, 0)),
      grossChecked: round2(rows.reduce((s, r) => s + num(r.gross), 0)),
      byType,
    },
  };
}

export function exceptionsToCSV(exceptions) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return ['type,order_id,platform,amount_inr,detail',
    ...exceptions.map((e) => [e.type, e.orderId, e.platform, e.amount, esc(e.detail)].join(','))].join('\n') + '\n';
}

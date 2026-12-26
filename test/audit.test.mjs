import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, auditOrders, exceptionsToCSV } from '../src/audit.mjs';

const clean = { order_id:'A1', platform:'Swiggy', status:'delivered', gross:300, commission:60,
  ads:0, refund:0, cancellation_charge:0, restaurant_cancelled:'No', packaging_fee:10,
  gst_on_fees:12.6, payout:217.4 }; // GST = 18% of (60+10)

test('clean order produces no exceptions', () => {
  const r = auditOrders([clean]);
  assert.equal(r.summary.exceptionCount, 0);
  assert.equal(r.summary.totalExceptionAmount, 0);
});
test('commission above contract flagged with excess only', () => {
  const r = auditOrders([{...clean, commission:69.3, gst_on_fees:14.27}]); // 23.1% vs 20%
  const e = r.exceptions.find(x=>x.type==='commission_above_contract');
  assert.ok(e); assert.equal(e.amount, 9.3);
});
test('ads without opt-in flagged; opt-in clears it', () => {
  const row = {...clean, ads:50, gst_on_fees:21.6};
  assert.equal(auditOrders([row]).exceptions[0].type, 'ads_without_optin');
  assert.equal(auditOrders([row], {adsOptIn:true}).summary.exceptionCount, 0);
});
test('refund on delivered order flagged, not on cancelled', () => {
  assert.ok(auditOrders([{...clean, refund:120}]).exceptions.some(e=>e.type==='refund_on_delivered'));
  assert.ok(!auditOrders([{...clean, refund:120, status:'cancelled'}]).exceptions.some(e=>e.type==='refund_on_delivered'));
});
test('cancellation charge flagged only when restaurant did not cancel', () => {
  const row = {...clean, status:'cancelled', cancellation_charge:80, gst_on_fees:27};
  assert.ok(auditOrders([row]).exceptions.some(e=>e.type==='cancellation_charge_not_restaurant'));
  assert.ok(!auditOrders([{...row, restaurant_cancelled:'Yes'}]).exceptions.some(e=>e.type==='cancellation_charge_not_restaurant'));
});
test('packaging double-charge flagged as excess', () => {
  const r = auditOrders([{...clean, packaging_fee:20, gst_on_fees:14.4}]);
  assert.equal(r.exceptions.find(e=>e.type==='packaging_fee_excess').amount, 10);
});
test('GST on fees mismatch flagged', () => {
  const r = auditOrders([{...clean, gst_on_fees:20}]); // expected 12.6
  assert.equal(r.exceptions.find(e=>e.type==='gst_on_fees_mismatch').amount, 7.4);
});
test('duplicate order flagged once, repeat row not double-flagged', () => {
  const r = auditOrders([clean, {...clean}]);
  assert.equal(r.exceptions.filter(e=>e.type==='duplicate_order').length, 1);
  assert.equal(r.summary.exceptionCount, 1);
});
test('rounding within tolerance ignored', () => {
  assert.equal(auditOrders([{...clean, commission:60.5, gst_on_fees:12.69}]).summary.exceptionCount, 0);
});
test('parseCSV handles quotes, commas, CRLF, rupee signs', () => {
  const rows = parseCSV('order_id,gross,note\r\n"A,1","₹1,000","said ""hi"""\r\n');
  assert.equal(rows[0].order_id, 'A,1');
  assert.equal(rows[0].note, 'said "hi"');
  assert.equal(auditOrders([{...clean, gross:rows[0].gross, commission:200, gst_on_fees:37.8}]).summary.exceptionCount, 0);
});
test('summary aggregates by type and gross', () => {
  const r = auditOrders([clean, {...clean, order_id:'A2', ads:30, gst_on_fees:18}]);
  assert.equal(r.summary.ordersChecked, 2);
  assert.equal(r.summary.grossChecked, 600);
  assert.equal(r.summary.byType.ads_without_optin.amount, 30);
});
test('exceptionsToCSV escapes detail', () => {
  const csv = exceptionsToCSV([{type:'x',orderId:'A1',platform:'Swiggy',amount:5,detail:'a "b"'}]);
  assert.match(csv, /"a ""b"""/);
});

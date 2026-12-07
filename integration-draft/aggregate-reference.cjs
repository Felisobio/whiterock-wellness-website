/* Synthetic-only reference implementation. Not a deployed Netlify function. */
'use strict';
function aggregate(rows) {
  const allowed = new Set(['facebook','instagram','meta','unattributed']);
  const seen = new Set();
  const out = {requests:0,confirmed:0,paidAttendedNew:0,revenueKobo:0};
  for (const row of rows) {
    if (!allowed.has(row.source) || typeof row.requestId !== 'string' || seen.has(row.requestId)) continue;
    seen.add(row.requestId);
    out.requests++;
    if (row.confirmed === true) out.confirmed++;
    if (row.newClient === true && row.paid === true && row.attended === true) out.paidAttendedNew++;
    if (Number.isSafeInteger(row.netRevenueKobo) && row.netRevenueKobo >= 0) out.revenueKobo += row.netRevenueKobo;
  }
  return out;
}
module.exports = {aggregate};

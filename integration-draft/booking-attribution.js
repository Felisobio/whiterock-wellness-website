/* Draft only: not loaded by production HTML. No network, cookies, storage or patient data. */
(function(root){
  'use strict';
  const campaigns = Object.freeze({
    wrw_lagos_202612: 'Lagos December 2026'
  });
  const sources = new Set(['facebook','instagram','meta']);
  function bookingSource(search) {
    const p = new URLSearchParams(search || '');
    const source = (p.get('utm_source') || '').toLowerCase();
    const medium = (p.get('utm_medium') || '').toLowerCase();
    const campaign = p.get('utm_campaign') || '';
    if (sources.has(source) && medium === 'paid_social' &&
        Object.prototype.hasOwnProperty.call(campaigns,campaign)) {
      return 'WhiteRock Website | ' + source + ' | ' + campaign;
    }
    return 'WhiteRock Website | Unattributed';
  }
  root.WhiteRockAttribution = Object.freeze({bookingSource});
})(globalThis);

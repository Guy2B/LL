/* Lune Beauty — cookieless visit counter.
 * Sends page views, treatment clicks and contact actions as anonymous counts to the
 * Lune Beauty CRM (Cloudflare, EU). No cookies, no local storage, no IP stored. */
(function(){
  'use strict';
  var ENDPOINT = 'https://lune-crm.pages.dev/api/track';
  // optional visit insights, loaded only after consent (see lune-consent.js); inactive until a Clarity id is set there
  try {
    var me = document.currentScript || document.querySelector('script[src*="lune-stats.js"]');
    ['lune-consent.js', 'lune-promo.js'].forEach(function(f){
      if (me && !document.querySelector('script[src*="' + f + '"]')) {
        var cs = document.createElement('script'); cs.src = me.src.replace(/lune-stats\.js(\?.*)?$/, f); cs.defer = true; document.head.appendChild(cs);
      }
    });
  } catch (_) {}
  // own visits (owner, studio): open lunebeauty.de/?ich=1 once per device to stop counting it, ?ich=0 to count again
  try {
    var ich = new URLSearchParams(location.search).get('ich');
    if (ich === '1') localStorage.setItem('lune_self', '1');
    if (ich === '0') localStorage.removeItem('lune_self');
    if (localStorage.getItem('lune_self') === '1') { window.LuneSelf = true; return; }
  } catch (_) {}
  if (navigator.doNotTrack === '1' || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;

  function send(payload){
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], {type:'text/plain'}))) return;
      fetch(ENDPOINT, {method:'POST', body:body, keepalive:true, mode:'cors', headers:{'content-type':'text/plain'}}).catch(function(){});
    } catch (_) {}
  }

  var params = new URLSearchParams(location.search);
  send({
    t: 'page',
    p: location.pathname.replace(/^\/LL(?=\/)/, '') || '/',
    r: document.referrer || '',
    u: params.get('utm_source') || (params.get('gclid') || params.get('gbraid') || params.get('wbraid') ? 'google-ads' : ''),
    l: (document.documentElement.lang || '').slice(0, 2),
  });

  // Booking form funnel: which fields get filled, which are rejected on submit. Field names only, never values.
  var FIELDS = {service:1, date:1, time:1, name:1, phone:1, email:1}, filled = {}, rejected = {}, lastTry = 0;
  function isBookingForm(f){ return !!(f && f.elements && f.elements.service && f.elements.date && f.elements.phone); }
  document.addEventListener('change', function(e){
    var t = e.target, f = t && t.form;
    if (!isBookingForm(f) || !FIELDS[t.name] || filled[t.name] || !String(t.value || '').trim()) return;
    filled[t.name] = 1; send({t:'event', k:'bf_' + t.name});
  }, true);
  document.addEventListener('invalid', function(e){
    var t = e.target, f = t && t.form;
    if (!isBookingForm(f) || !FIELDS[t.name] || rejected[t.name]) return;
    rejected[t.name] = 1; send({t:'event', k:'bi_' + t.name});
  }, true);

  var lastItem = '', lastAt = 0;
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target.closest('a,button') : null;
    if (!el) return;
    if (el.tagName === 'BUTTON' && (el.type || 'submit') === 'submit' && isBookingForm(el.form)) {
      var nowTry = Date.now();
      if (nowTry - lastTry > 10000) { lastTry = nowTry; send({t:'event', k:'booking_try'}); }
      return;
    }
    var service = el.getAttribute('data-service');
    if (service) {
      var now = Date.now();
      if (service === lastItem && now - lastAt < 3000) return;
      lastItem = service; lastAt = now;
      send({t:'item', k: service});
      return;
    }
    var href = el.getAttribute('href') || '';
    if (/wa\.me|whatsapp/i.test(href)) send({t:'event', k:'whatsapp'});
    else if (/^tel:/i.test(href)) send({t:'event', k:'phone'});
    else if (/instagram\.com/i.test(href)) send({t:'event', k:'instagram'});
    else if (/#(booking|anfrage)$/.test(href)) send({t:'event', k:'booking_open'});
  }, true);

  // Booking and skin-check requests: the site dispatches these events after a successful send.
  window.addEventListener('lune:slots', function(e){ var k = e && e.detail && e.detail.k; if (/^(slots_shown|slot_pick|slots_none)$/.test(k || '')) send({t:'event', k:k}); });
  window.addEventListener('lune:booking-sent', function(){ send({t:'event', k:'booking_submit'}); });
  window.addEventListener('lune:booking-failed', function(){ send({t:'event', k:'booking_fail'}); });
  // why a time was refused (sunday / early / late), never the chosen values
  window.addEventListener('lune:booking-time-rejected', function(e){ var r = e && e.detail && e.detail.reason; if (/^(sunday|early|late)$/.test(r || '')) send({t:'event', k:'bt_' + r}); });
  window.addEventListener('lune:skin-request-sent', function(){ send({t:'event', k:'skin_request'}); });
})();

/* Lune Beauty: free appointment times in the booking form.
 * After a treatment is chosen, a few free times per day (3-4, from the studio calendar) are shown;
 * tapping one fills "Wunschtag" and "Wunschzeit". The request is still confirmed by the studio.
 * The manual date/time fields stay for any other wish. */
(function(){
  'use strict';
  var API = 'https://karte.lunebeauty.de/api/slots';
  var FIRST = 4;
  var WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  var cache = {}, lastKey = '', box = null, shownOnce = false;

  function $(id){ return document.getElementById(id); }
  function track(k){ try { window.dispatchEvent(new CustomEvent('lune:slots', {detail: {k: k}})); } catch(_) {} }
  function label(iso){
    var d = new Date(iso + 'T12:00:00'), p = iso.split('-');
    return WD[d.getDay()] + ' ' + p[2] + '.' + p[1] + '.';
  }
  function css(){
    if ($('lune-slots-css')) return;
    var s = document.createElement('style'); s.id = 'lune-slots-css';
    s.textContent = '#lune-slots{margin:4px 0 18px;padding:16px;border:1px solid rgba(195,160,99,.45);border-radius:18px;background:#fffdf9}' +
      '#lune-slots .ls-h{font-weight:600;margin:0 0 4px}#lune-slots .ls-sub{font-size:.88rem;opacity:.75;margin:0 0 12px}' +
      '#lune-slots .ls-day{display:grid;grid-template-columns:76px 1fr;gap:8px;align-items:center;padding:8px 0;border-top:1px solid rgba(195,160,99,.2)}' +
      '#lune-slots .ls-day:first-of-type{border-top:0}#lune-slots .ls-d{font-weight:600;font-size:.95rem}' +
      '#lune-slots .ls-t{display:flex;flex-wrap:wrap;gap:6px}' +
      '#lune-slots button.ls-b{min-height:40px;padding:8px 13px;border-radius:999px;border:1px solid rgba(195,160,99,.6);background:#fff;color:inherit;font:inherit;font-size:.95rem;cursor:pointer}' +
      '#lune-slots button.ls-b.on{background:#2f261d;border-color:#2f261d;color:#fff}' +
      '#lune-slots .ls-more{margin-top:10px;background:none;border:0;padding:6px 0;color:#8a6429;font:inherit;font-weight:600;cursor:pointer;text-decoration:underline}' +
      '#lune-slots .ls-ok{margin-top:10px;font-size:.92rem;color:#2d6a3e;font-weight:600}' +
      '@media(prefers-color-scheme:dark){html.dark #lune-slots{background:transparent}}';
    document.head.appendChild(s);
  }
  function ensureBox(){
    if (box && document.body.contains(box)) return box;
    var anchor = $('booking-group-date') || ($('booking-date') && $('booking-date').closest('.booking-field'));
    if (!anchor) return null;
    box = document.createElement('div'); box.id = 'lune-slots'; box.hidden = true;
    box.setAttribute('aria-live', 'polite');
    anchor.parentNode.insertBefore(box, anchor);
    return box;
  }
  function pick(date, time, btn){
    var d = $('booking-date'), t = $('booking-time');
    if (!d || !t) return;
    d.value = date; d.dispatchEvent(new Event('change', {bubbles: true}));
    t.value = time; t.dispatchEvent(new Event('input', {bubbles: true})); t.dispatchEvent(new Event('change', {bubbles: true}));
    box.querySelectorAll('.ls-b.on').forEach(function(b){ b.classList.remove('on'); });
    if (btn) btn.classList.add('on');
    var ok = box.querySelector('.ls-ok');
    if (!ok){ ok = document.createElement('div'); ok.className = 'ls-ok'; box.appendChild(ok); }
    ok.textContent = '✓ ' + label(date) + ' um ' + time + ' Uhr gewählt. Bitte unten Ihre Kontaktdaten eintragen.';
    track('slot_pick');
    var n = $('booking-name'); if (n && !n.value) setTimeout(function(){ try { n.scrollIntoView({behavior: 'smooth', block: 'center'}); } catch(_) {} }, 150);
  }
  function render(days, all){
    var b = ensureBox(); if (!b) return;
    if (!days || !days.length){ b.hidden = true; b.innerHTML = ''; track('slots_none'); return; }
    var list = all ? days : days.slice(0, FIRST);
    var curD = ($('booking-date') || {}).value, curT = ($('booking-time') || {}).value;
    b.innerHTML = '<p class="ls-h">Freie Termine</p><p class="ls-sub">Tippen Sie auf eine Uhrzeit. Ihr Termin wird vom Studio kurz bestätigt.</p>' +
      list.map(function(d){
        return '<div class="ls-day"><div class="ls-d">' + label(d.date) + '</div><div class="ls-t">' +
          d.times.map(function(t){ return '<button type="button" class="ls-b' + (d.date === curD && t === curT ? ' on' : '') + '" data-d="' + d.date + '" data-t="' + t + '">' + t + '</button>'; }).join('') +
          '</div></div>';
      }).join('') +
      (!all && days.length > FIRST ? '<button type="button" class="ls-more">Weitere Tage anzeigen</button>' : '') +
      '<p class="ls-sub" style="margin:12px 0 0">Kein passender Termin dabei? Tragen Sie unten Ihren Wunschtermin ein.</p>';
    b.hidden = false;
    b.querySelectorAll('.ls-b').forEach(function(x){ x.onclick = function(){ pick(x.getAttribute('data-d'), x.getAttribute('data-t'), x); }; });
    var more = b.querySelector('.ls-more'); if (more) more.onclick = function(){ render(days, true); };
    if (!shownOnce){ shownOnce = true; track('slots_shown'); }
  }
  function load(){
    var s = $('booking-service'), dEl = $('booking-duration');
    if (!s) return;
    var dur = Number(dEl && dEl.value) || 60;
    var key = s.value ? s.value + '|' + dur : '';
    if (key === lastKey) return;
    lastKey = key;
    if (!key){ var b = ensureBox(); if (b){ b.hidden = true; b.innerHTML = ''; } return; }
    if (cache[dur]){ render(cache[dur]); return; }
    fetch(API + '?d=' + dur, {cache: 'no-store'}).then(function(r){ return r.json(); }).then(function(j){
      if (!j || !j.ok) return;
      cache[dur] = j.days || [];
      if (lastKey === key) render(cache[dur]);
    }).catch(function(){ /* without the list the manual fields still work */ });
  }
  function init(){
    if (!$('booking-form') || !$('booking-service')) return;
    css(); ensureBox();
    $('booking-service').addEventListener('change', function(){ setTimeout(load, 50); });
    // the service is also preset by the "Termin" links of the price list (without a change event)
    setInterval(load, 800);
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

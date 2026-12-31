/* Lune Beauty: optional "Ergänzung" in the booking form (from 01.01.2027).
 * Small treatments are no longer bookable alone on the website: they can be added to a main treatment.
 * The choice adds its duration and price (free slots and opening-hour checks use the total)
 * and travels to the CRM in the notes: "[Ergänzung: Wimpernfärben]". */
(function(){
  'use strict';
  // name: [minutes, price €]
  var EXTRAS = {
    'Hals & Dekolleté': [15, 16],
    'Lune Glow-Upgrade': [20, 35],
    'Oberlippe Waxing': [10, 29],
    'Kinn Waxing': [10, 29],
    'Wimpernfärben': [30, 35],
    'Augenbrauen färben': [30, 35],
    'Augenbrauenkorrektur': [30, 35],
    'Klassische Maniküre': [25, 33],
    'Basis Fußpflege': [45, 50],
    'Farbe': [30, 10]
  };
  function $(id){ return document.getElementById(id); }
  function num(v, re){ var m = String(v || '').match(re); return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : 0; }
  function base(){
    var s = $('booking-service'), out = {d: 0, p: 0};
    if (!s || !s.value) return out;
    document.querySelectorAll('#pricing .book-link[data-service],#journeys .book-link[data-service]').forEach(function(a){
      if (out.d || a.getAttribute('data-service') !== s.value) return;
      var li = a.closest('li'); if (!li) return;
      out.d = num((li.querySelector('.service-meta') || {}).textContent, /(\d+)\s*Min/);
      out.p = num((li.querySelector('.price') || {}).textContent, /([\d.]+(?:,\d+)?)\s*€/);
    });
    return out;
  }
  // Dekolleté costs less with the Hydro Boost (89 → 99 €, 75 → 80 min) than with the Basisbehandlung (69 → 85 €, 60 → 75 min)
  function val(e){
    var s = $('booking-service');
    if (e === 'Hals & Dekolleté' && s && s.value === 'Hydro Boost Gesicht') return [5, 10];
    return EXTRAS[e];
  }
  // old links of the former combined treatments: main treatment + extra
  var ALIAS = {
    'Basisbehandlung Gesicht + Hals + Dekolleté': ['Basisbehandlung Gesicht', 'Hals & Dekolleté'],
    'Hydro Boost Gesicht & Dekolleté': ['Hydro Boost Gesicht', 'Hals & Dekolleté'],
    'Kombi Augenbehandlung': ['Lune Augenblick', ''],
    'LED Maske': ['', 'Lune Glow-Upgrade'],
    'Radiofrequenz': ['', 'Lune Glow-Upgrade']
  };
  function chosen(){ var x = $('booking-extra'); return x && EXTRAS[x.value] ? x.value : ''; }
  function eur(n){ return n.toFixed(2).replace('.', ',') + ' €'; }
  function update(){
    var e = chosen(), b = base(), dur = $('booking-duration'), price = $('booking-price'), info = $('booking-service-meta');
    // a Rituel (Les Rituels de Lune) is three appointments: show the total price and the length of the first one
    var sv = $('booking-service');
    if (sv && /^Rituel /.test(sv.value) && b.d && info){
      info.hidden = false;
      info.textContent = '3 Termine im Abstand von 3 oder 4 Wochen · ' + eur(b.p) + ' gesamt · 1. Termin ca. ' + b.d + ' Minuten';
      return;
    }
    if (!e || !b.d) return;
    var v = val(e), d = b.d + v[0], p = b.p + v[1];
    if (dur) dur.value = String(d);
    if (price) price.value = String(p);
    if (info){ info.hidden = false; info.textContent = '⏱ ' + d + ' Minuten · ' + eur(p) + ' (inkl. ' + e + ')'; }
    if (window.LuneUpdateBookingTimeLimits) window.LuneUpdateBookingTimeLimits();
  }
  function build(){
    var meta = $('booking-service-meta'), field = meta && meta.closest('.booking-field');
    if (!field || $('booking-extra')) return;
    var div = document.createElement('div');
    div.className = 'booking-field';
    div.innerHTML = '<label for="booking-extra">Ergänzung zu Ihrer Behandlung <span style="font-weight:400;opacity:.7">(optional)</span></label>' +
      '<select id="booking-extra" name="extra" translate="no" class="notranslate"><option value="">Keine Ergänzung</option>' +
      Object.keys(EXTRAS).map(function(k){ return '<option value="' + k + '">' + k + (k === 'Hals & Dekolleté' ? ' · + 10 bis 16 €' : k === 'Lune Glow-Upgrade' ? ' (LED + Radiofrequenz) · + 35 €' : ' · + ' + EXTRAS[k][1] + ' €') + '</option>'; }).join('') +
      '</select><div class="service-meta" style="margin-top:6px;font-size:.88rem">Einzelne Leistungen bieten wir Mitgliedern im Lune Mondkreis sowie in Kombination mit einer Behandlung an. Sprechen Sie uns gern an.</div>';
    field.parentNode.insertBefore(div, field.nextSibling);
    // extras appear only once a main treatment is chosen
    function toggle(){ var sv = $('booking-service'); div.hidden = !(sv && sv.value) || /^Rituel /.test(sv.value); }
    toggle(); setInterval(function(){ toggle(); var sv = $('booking-service'); if (sv && /^Rituel /.test(sv.value)) update(); }, 800);
    // a link like index.html?service=LED%20Maske presets the extra (it is no longer a main treatment)
    try {
      var q = new URLSearchParams(location.search).get('service');
      if (q && EXTRAS[q]) $('booking-extra').value = q;
      else if (q && ALIAS[q]) setTimeout(function(){
        var s = $('booking-service'); if (ALIAS[q][0]) { s.value = ALIAS[q][0]; s.dispatchEvent(new Event('change', {bubbles: true})); }
        if (ALIAS[q][1]) { $('booking-extra').value = ALIAS[q][1]; setTimeout(update, 60); setTimeout(update, 700); }
      }, 400);
    } catch (_) {}
    $('booking-extra').addEventListener('change', function(){ setTimeout(update, 30); });
    $('booking-service').addEventListener('change', function(){ toggle(); setTimeout(update, 30); });
  }
  // called by the submit handler: the extra goes into the notes, duration and price include it
  window.LuneExtra = {
    apply: function(fd){
      var e = fd.get('extra'); fd.delete('extra');
      var b = base();
      if (!e || !EXTRAS[e] || !b.d) return;
      fd.set('notes', (String(fd.get('notes') || '') + ' [Ergänzung: ' + e + ']').trim());
      var v = val(e);
      if (b.d) fd.set('durationMinutes', String(b.d + v[0]));
      if (b.p) fd.set('price', String(b.p + v[1]));
    },
    reset: function(){ var x = $('booking-extra'); if (x) x.value = ''; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

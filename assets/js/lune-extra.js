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
    'Wimpernfärben': [30, 20],
    'Augenbrauen zupfen': [15, 15],
    'Augenbrauen Pflege': [30, 30],
    'Farbe': [10, 10]
  };
  // which extras fit which main treatment (by the option group of the booking select, or by the treatment itself)
  var EYES = ['Augenbrauen zupfen', 'Augenbrauen Pflege', 'Wimpernfärben'];
  function allowed(){
    var s = $('booking-service'); if (!s || !s.value) return [];
    var v = s.value, opt = s.options[s.selectedIndex], grp = opt && opt.parentNode && opt.parentNode.label || '';
    if (/^Rituel /.test(v) || v === 'Lune Augenblick') return [];
    if (grp === 'Gesicht') return (v === 'Basisbehandlung Gesicht' || v === 'Hydro Boost Gesicht' ? ['Hals & Dekolleté'] : []).concat(['Lune Glow-Upgrade'], EYES);
    if (grp === 'Waxing') return EYES.slice();
    if (grp === 'Maniküre & Fußpflege') return ['Farbe'];
    if (grp === 'Augenpflege') return EYES.filter(function(k){ return k !== v && !(v !== 'Wimpernfärben' && k !== 'Wimpernfärben'); });
    return [];
  }
  function label(k){ if (k === 'Farbe') return 'Farbservice · + 10 €'; return k + (k === 'Hals & Dekolleté' ? ' · + ' + val(k)[1] + ' €' : k === 'Lune Glow-Upgrade' ? ' (LED + Radiofrequenz) · + 35 €' : k === 'Farbe' ? 'service · + 10 €' : ' · + ' + EXTRAS[k][1] + ' €'); }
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
  function chosen(){ var x = $('booking-extra'); return x && EXTRAS[x.value] && allowed().indexOf(x.value) >= 0 ? x.value : ''; }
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
    if (!b.d) return;
    if (!e){
      if (dur) dur.value = String(b.d);
      if (price) price.value = String(b.p);
      if (info){ info.hidden = false; info.textContent = '⏱ ' + b.d + ' Minuten · ' + eur(b.p); }
      if (window.LuneUpdateBookingTimeLimits) window.LuneUpdateBookingTimeLimits();
      return;
    }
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
      '<select id="booking-extra" name="extra" translate="no" class="notranslate"><option value="">Keine Ergänzung</option></select><div class="service-meta" style="margin-top:6px;font-size:.88rem">Einzelne Leistungen bieten wir Mitgliedern im Lune Mondkreis sowie in Kombination mit einer Behandlung an. Sprechen Sie uns gern an.</div>';
    field.parentNode.insertBefore(div, field.nextSibling);
    // extras appear only once a main treatment is chosen
    // only the extras that fit the chosen treatment are offered; none fit → the field stays hidden
    var last = null;
    function toggle(){
      var sv = $('booking-service'), sel = $('booking-extra'), list = allowed(), key = (sv && sv.value || '') + '|' + list.join(',');
      div.hidden = !list.length;
      if (key === last) return; last = key;
      var keep = sel.value;
      sel.innerHTML = '<option value="">Keine Ergänzung</option>' + list.map(function(k){ return '<option value="' + k + '">' + label(k) + '</option>'; }).join('');
      sel.value = list.indexOf(keep) >= 0 ? keep : '';
    }
    toggle(); setInterval(function(){ toggle(); var sv = $('booking-service'); if (sv && /^Rituel /.test(sv.value)) update(); }, 800);
    // a link like index.html?service=LED%20Maske presets the extra (it is no longer a main treatment)
    try {
      var q = new URLSearchParams(location.search).get('service');
      if (q && EXTRAS[q]) { var o = document.createElement('option'); o.value = q; o.textContent = label(q); $('booking-extra').appendChild(o); $('booking-extra').value = q; }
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
      if (!e || !EXTRAS[e] || !b.d || allowed().indexOf(e) < 0) return;
      fd.set('notes', (String(fd.get('notes') || '') + ' [Ergänzung: ' + e + ']').trim());
      var v = val(e);
      if (b.d) fd.set('durationMinutes', String(b.d + v[0]));
      if (b.p) fd.set('price', String(b.p + v[1]));
    },
    reset: function(){ var x = $('booking-extra'); if (x) x.value = ''; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

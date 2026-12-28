/* Lune Beauty: optional "Ergänzung" in the booking form (from 01.01.2027).
 * Small treatments are no longer bookable alone on the website: they can be added to a main treatment.
 * The choice adds its duration and price (free slots and opening-hour checks use the total)
 * and travels to the CRM in the notes: "[Ergänzung: Wimpernfärben]". */
(function(){
  'use strict';
  // name: [minutes, price €]
  var EXTRAS = {
    'LED Maske': [10, 10],
    'Radiofrequenz': [10, 10],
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
    document.querySelectorAll('#pricing .book-link[data-service]').forEach(function(a){
      if (out.d || a.getAttribute('data-service') !== s.value) return;
      var li = a.closest('li'); if (!li) return;
      out.d = num((li.querySelector('.service-meta') || {}).textContent, /(\d+)\s*Min/);
      out.p = num((li.querySelector('.price') || {}).textContent, /([\d.]+(?:,\d+)?)\s*€/);
    });
    return out;
  }
  function chosen(){ var x = $('booking-extra'); return x && EXTRAS[x.value] ? x.value : ''; }
  function eur(n){ return n.toFixed(2).replace('.', ',') + ' €'; }
  function update(){
    var e = chosen(), b = base(), dur = $('booking-duration'), price = $('booking-price'), info = $('booking-service-meta');
    if (!e || !b.d) return;
    var d = b.d + EXTRAS[e][0], p = b.p + EXTRAS[e][1];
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
      Object.keys(EXTRAS).map(function(k){ return '<option value="' + k + '">' + k + ' · + ' + EXTRAS[k][1] + ' €</option>'; }).join('') +
      '</select><div class="service-meta" style="margin-top:6px;font-size:.88rem">Ab dem zweiten Besuch buchen Mitglieder im Lune Mondkreis einzelne Leistungen auch ohne Hauptbehandlung, direkt per <a href="https://wa.me/491791544002" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">WhatsApp</a>.</div>';
    field.parentNode.insertBefore(div, field.nextSibling);
    // a link like index.html?service=LED%20Maske presets the extra (it is no longer a main treatment)
    try { var q = new URLSearchParams(location.search).get('service'); if (q && EXTRAS[q]) $('booking-extra').value = q; } catch (_) {}
    $('booking-extra').addEventListener('change', function(){ setTimeout(update, 30); });
    $('booking-service').addEventListener('change', function(){ setTimeout(update, 30); });
  }
  // called by the submit handler: the extra goes into the notes, duration and price include it
  window.LuneExtra = {
    apply: function(fd){
      var e = fd.get('extra'); fd.delete('extra');
      if (!e || !EXTRAS[e]) return;
      var b = base();
      fd.set('notes', (String(fd.get('notes') || '') + ' [Ergänzung: ' + e + ']').trim());
      if (b.d) fd.set('durationMinutes', String(b.d + EXTRAS[e][0]));
      if (b.p) fd.set('price', String(b.p + EXTRAS[e][1]));
    },
    reset: function(){ var x = $('booking-extra'); if (x) x.value = ''; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

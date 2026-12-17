/* klasseSachsen · Sammlung (A15): Stand der Gruppe in Album, Zähler und Detailfenster.
   Daten: window.klasseSachsenItems (items.js). Die Seite ist ohne Skript schon mit dem Beispielstand gefüllt. */
(function () {
  'use strict';
  var I = window.klasseSachsenItems;
  if (!I) return;
  var dialog = document.getElementById('bb-detail');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var zeilen = function (t) { return t.split(/(?<=[.!?])\s+/).map(function (z) { return '<span class="bb-satzzeile">' + esc(z) + '</span>'; }).join(' '); };
  var feldName = function (id) { return I.felder.filter(function (f) { return f.id === id; })[0]; };

  function ring(svg, n, von) {
    var c = svg && svg.querySelector('.bb-ring-wert');
    if (c) c.setAttribute('stroke-dashoffset', (Number(c.getAttribute('data-ring-umfang')) * (1 - n / von)).toFixed(2));
  }

  function stand() {
    var liste = I.gesammelt(), da = {}, gesamt = 0;
    liste.forEach(function (e) { da[e.id] = e; });
    /* „Neu“ nur am zuletzt gefundenen Fundstück */
    var neuestes = liste.filter(function (e) { return e.selbst; }).sort(function (a, b) { return String(b.zeit).localeCompare(String(a.zeit)); })[0];
    document.querySelectorAll('.bb-sticker[data-item]').forEach(function (b) {
      var e = da[b.getAttribute('data-item')];
      b.setAttribute('data-gefunden', e ? 'ja' : 'nein');
      b.toggleAttribute('data-neu', !!(e && neuestes && e.id === neuestes.id));
      if (e) gesamt++;
    });
    document.querySelectorAll('[data-ort]').forEach(function (o) {
      var alle = o.querySelectorAll('.bb-sticker'), n = o.querySelectorAll('.bb-sticker[data-gefunden="ja"]').length;
      var z = o.querySelector('[data-zahl-ort]'); if (z) z.textContent = n;
      ring(o.querySelector('.bb-ring'), n, alle.length);
    });
    var g = document.querySelector('[data-zahl-gesamt]'); if (g) g.textContent = gesamt;
    var box = document.querySelector('.bb-gesamt');
    if (box) { box.setAttribute('aria-label', gesamt + ' von ' + I.katalog.length + ' Fundstücken gefunden'); ring(box.querySelector('.bb-ring'), gesamt, I.katalog.length); }
  }

  function textBlock(it, f) {
    var html = zeilen(it.satz[f]);
    (it.wende || []).forEach(function (w) { html += ' <span class="bb-satzzeile bb-wende-zeile"><b>' + esc(w.name) + ':</b> ' + esc(w.satz[f]) + '</span>'; });
    return '<span data-fassung="' + f + '" data-vorlese-ziel="item-' + it.id + '-' + f + '">' + html + '</span>';
  }

  function oeffnen(knopf) {
    var it = I.item(knopf.getAttribute('data-item')); if (!it || !dialog) return;
    var gefunden = knopf.getAttribute('data-gefunden') === 'ja', f = feldName(it.feld), o = I.orte[it.ort];
    if (window.klasseSachsenVorlesen) window.klasseSachsenVorlesen.stopp();
    var q = function (s) { return dialog.querySelector('[data-detail-' + s + ']'); };
    q('bild').src = 'bildbeitrag/items/' + (it.bild || it.wende[0].bild) + '.webp';
    dialog.setAttribute('data-gefunden', gefunden ? 'ja' : 'nein');
    q('ort').textContent = o.name;
    q('name').textContent = gefunden ? it.name : 'Noch offen';
    q('feld').innerHTML = '<svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#bb-' + f.id + '"/></svg>Feld ' + esc(f.name) + ': ' + esc(f.frage);
    q('satz').innerHTML = gefunden ? textBlock(it, 'normal') + textBlock(it, 'einfach') : '';
    var w = q('wende');
    w.hidden = !(gefunden && it.wende);
    w.innerHTML = gefunden && it.wende ? it.wende.map(function (s) {
      return '<figure><img src="bildbeitrag/items/' + s.bild + '.webp" width="768" height="768" alt=""><figcaption>' + esc(s.name) + '</figcaption></figure>';
    }).join('') : '';
    q('herkunft').textContent = gefunden ? 'Gefunden: ' + it.herkunft + '.' : 'Ihr bekommt es hier: ' + it.herkunft + '.';
    var vk = dialog.querySelector('[data-vorlesen-knopf]');
    vk.setAttribute('data-vorlese', 'item-' + it.id);
    vk.hidden = !gefunden;
    dialog.showModal();
  }

  document.addEventListener('click', function (ev) {
    var s = ev.target.closest('.bb-sticker[data-item]');
    if (s) { oeffnen(s); return; }
    if (ev.target.closest('[data-dialog-zu]') || ev.target === dialog) { if (window.klasseSachsenVorlesen) window.klasseSachsenVorlesen.stopp(); dialog.close(); }
  });
  if (dialog) dialog.addEventListener('close', function () { if (window.klasseSachsenVorlesen) window.klasseSachsenVorlesen.stopp(); });
  window.addEventListener('sammlung-geaendert', stand);
  stand();
})();

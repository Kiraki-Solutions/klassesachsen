/* klasseSachsen · Arbeitsansichten, Aktionen je Ansicht: Zeitwahl und Laden für den Ausflug, Gruppen und Codes, Bildbeiträge
   löschen, Ort bearbeiten mit Gerätevorschau, Import, Items, Gestaltung, Archiv, Betrieb, Rollen, Auswertung.
   Baut auf verwaltung.js (window.klasseSachsenVw). Speichert nur im Browser (localStorage „klassesachsen-redaktion“). */
(function () {
  'use strict';
  var VW = window.klasseSachsenVw;
  if (!VW) return;
  var $ = VW.$, $$ = VW.$$, esc = VW.esc, sym = VW.symbol, A = VW.aktionen;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heute = function () { return new Date().toISOString().slice(0, 10); };
  var zustandPill = function (z, text) { return '<span class="vw-zustand" data-zustand="' + z + '">' + esc(text) + '</span>'; };
  var navZahl = function (href, n) { var z = $('.vw-seitenleiste a[href="' + href + '"] .vw-zahl > span[aria-hidden]'); if (z) z.textContent = n; };

  /* ---------- Lehrkraft: Zeitrahmen (Pläne blendet CSS über :has um), Adresse ?zeit= ---------- */
  var zeitRadios = $$('input[data-zeitwahl]');
  var planZeichnen = function (r) {
    var d = JSON.parse(r.getAttribute('data-plan-daten')), ziel = $('[data-plaene]'), b = d.balken;
    ziel.innerHTML = '<div class="vw-plan" data-plan="' + d.id + '"><div class="vw-plan-kopf"><h3 id="plan-name">' + esc(d.name) + ' · ' + d.minuten + ' Minuten</h3>' +
      '<p class="vw-plan-summe"><span><b>' + d.spiele + '</b> Min. Minispiele</span><span><b>' + d.rest + '</b> Min. Puffer</span></p></div>' +
      '<div class="vw-zeitbalken" role="img" aria-label="' + esc(d.label) + '"><span class="t-spiel" style="width:' + b[0] / 10 + '%"></span><span class="t-rest" style="width:' + b[1] / 10 + '%"></span><span class="t-puffer" style="width:' + b[2] / 10 + '%"></span></div>' +
      '<ol class="vw-ablauf">' + d.schritte.map(function (x) {
        return '<li class="vw-schritt' + (x.art === 'spiel' ? ' vw-schritt--spiel' : x.art === 'rest' ? ' vw-schritt--rest' : '') + '" data-art="' + x.art + '"><span class="vw-zeit">' + x.zeit + '</span>' +
          '<span class="vw-schritt-bild' + (x.bild.indexOf('<img') === 0 ? '' : ' vw-schritt-symbol') + '">' + x.bild + '</span><div><p class="vw-schritt-titel">' + esc(x.titel) + '</p><p class="vw-leise">' + esc(x.satz) + '</p></div><span class="vw-dauer">' + x.dauer + ' Min.</span></li>';
      }).join('') + '</ol></div>';
  };
  if (zeitRadios.length) {
    var w = new URLSearchParams(location.search).get('zeit');
    zeitRadios.forEach(function (r) {
      if (w && r.value === w) { r.checked = true; planZeichnen(r); }
      r.addEventListener('change', function () {
        planZeichnen(r); VW.ansagen('Ablauf für ' + JSON.parse(r.getAttribute('data-plan-daten')).name + ' angezeigt');
        var p = new URLSearchParams(location.search); p.set('zeit', r.value);
        history.pushState(null, '', location.pathname + '?' + p + location.hash);
      });
    });
    window.addEventListener('popstate', function () {
      var z = new URLSearchParams(location.search).get('zeit') || 'ausflug', r = $('input[data-zeitwahl][value="' + z + '"]');
      if (r) { r.checked = true; planZeichnen(r); }
    });
    $$('[data-zeit-setzen]').forEach(function (k) {
      k.addEventListener('click', function () {
        var r = $('input[data-zeitwahl][value="' + k.getAttribute('data-zeit-setzen') + '"]');
        r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
        $('#plan-titel').scrollIntoView({ block: 'start' }); r.focus({ preventScroll: true });
        VW.ansagen('Ablauf für die Unterrichtsstunde im Klassenzimmer');
      });
    });
  }
  $$('[data-offline-laden]').forEach(function (k) {
    var karte = k.closest('[data-offline]'), stand = $('[data-offline-stand]', karte), balken = $('[data-offline-balken]', karte), text = $('[data-offline-text]', karte);
    var teile = ['Rätsel', 'Bilder', 'Vorlese-Ton', 'Ortsprüfung'];
    k.addEventListener('click', function () {
      stand.hidden = false; k.disabled = true; var p = ruhig ? 100 : 0;
      var schritt = function () {
        p = Math.min(100, p + 5); balken.style.width = p + '%';
        if (p < 100) { text.textContent = 'Lädt ' + teile[Math.min(3, Math.floor(p / 25))] + ' … ' + p + ' %'; setTimeout(schritt, 90); return; }
        text.textContent = 'Alles da: 38 MB auf diesem Gerät. Die Quest läuft jetzt auch ohne Netz.';
        k.disabled = false; $('span', k).textContent = 'Erneut prüfen';
        $('.vw-symbol', karte).innerHTML = sym('haken');
      };
      schritt();
    });
  });

  /* ---------- Lehrkraft: Gruppen und Codes ---------- */
  var anzahl = $('[data-anzahl]');
  if (anzahl) {
    var gruppen = $$('[data-gruppe]'), stand = $('[data-gruppen-stand]');
    var setzen = function (n) {
      gruppen.forEach(function (g, i) { g.hidden = i >= n; });
      stand.textContent = n + ' Gruppen, ' + n + ' Geräte.'; navZahl('lehrkraft-gruppen.html', n);
    };
    $$('[data-schritt]').forEach(function (k) {
      k.addEventListener('click', function () {
        var n = Math.round(Number(anzahl.value)) || 6;
        n = Math.max(2, Math.min(12, n + Number(k.getAttribute('data-schritt'))));
        anzahl.value = n; VW.feldOk(anzahl); setzen(n);
      });
    });
    anzahl.addEventListener('change', function () { var n = Number(anzahl.value); if (n >= 2 && n <= 12 && n === Math.round(n)) setzen(n); });
    $$('[data-namensquelle]').forEach(function (r) {
      r.addEventListener('change', function () {
        var neu = r.value === 'farben' ? 'data-farbname' : 'data-motiv', alt = r.value === 'farben' ? 'data-motiv' : 'data-farbname';
        $$('[data-teamname]').forEach(function (f) { if (f.value === f.getAttribute(alt) || !f.value.trim()) VW.feldSetzen(f, f.getAttribute(neu)); });
        VW.ansagen('Teamnamen aus ' + (r.value === 'farben' ? 'Farben' : 'Bildmotiven'));
      });
    });
  }
  /* Stufe der Minispiele (Klasse 4–6 oder 7–8): gilt auf diesem Gerät für die Puzzles (localStorage „klassesachsen-stufe“) */
  var stufen = $$('input[data-stufenwahl]');
  if (stufen.length) {
    var gespeichert = null;
    try { gespeichert = window.localStorage.getItem('klassesachsen-stufe'); } catch (fehler) { gespeichert = null; }
    stufen.forEach(function (r) { if (gespeichert && r.value === gespeichert) r.checked = true; });
    var stufeMerken = function (wert) {
      try { window.localStorage.setItem('klassesachsen-stufe', wert); } catch (fehler) { VW.ansagen('Speichern geht gerade nicht.'); return; }
      VW.ansagen('Stufe Klasse ' + wert.replace('-', ' bis ') + ' gilt jetzt für die Minispiele.');
    };
    var gewaehlt = stufen.filter(function (r) { return r.checked; })[0];
    if (gewaehlt && !gespeichert) { try { window.localStorage.setItem('klassesachsen-stufe', gewaehlt.value); } catch (fehler) { gespeichert = null; } }
    stufen.forEach(function (r) { r.addEventListener('change', function () { if (r.checked) stufeMerken(r.value); }); });
  }
  A.drucken = function () { setTimeout(function () { window.print(); }, 80); };
  $$('[data-geheim]').forEach(function (c) {
    var code = c.getAttribute('data-geheim'), k = $('[data-geheim-zeigen]', c.closest('.vw-karte'));
    var zeigen = function (an) { c.textContent = an ? code : '••••'; c.setAttribute('aria-label', an ? 'Freigabe-Code ' + code.split('').join(' ') : 'Freigabe-Code verborgen'); k.setAttribute('aria-pressed', an); $('span', k).textContent = an ? 'Code verbergen' : 'Code zeigen'; };
    zeigen(false); k.addEventListener('click', function () { zeigen(k.getAttribute('aria-pressed') !== 'true'); });
  });

  /* ---------- Lehrkraft: Bildbeiträge einzeln löschen, Klasse löschen ---------- */
  var liste = $('[data-beitraege]');
  if (liste) {
    var dlg = $('#loeschen-dialog'), aktuell = null;
    var zaehlen = function () {
      var n = $$('[data-beitrag]', liste).length; $('[data-beitrag-zahl]').textContent = n; navZahl('lehrkraft-freigabe.html', n);
      $('[data-leer]').hidden = n > 0; liste.hidden = n === 0;
    };
    liste.addEventListener('click', function (e) {
      var k = e.target.closest('[data-loeschen-auf]'); if (!k) return;
      aktuell = k.closest('[data-beitrag]');
      $('[data-loeschen-satz]', dlg).textContent = 'Der Bildbeitrag der ' + k.getAttribute('data-name') + ' wird sofort gelöscht, auch aus dem Archiv. Das lässt sich nicht rückgängig machen.';
      VW.dialogAuf(dlg, k);
    });
    $('[data-loeschen-ja]', dlg).addEventListener('click', function () {
      if (!aktuell) return;
      var name = $('[data-loeschen-auf]', aktuell).getAttribute('data-name'), naechste = aktuell.nextElementSibling || aktuell.previousElementSibling;
      aktuell.remove(); aktuell = null; VW.dialogZu(dlg); zaehlen();
      VW.meldung('Gelöscht: Bildbeitrag der ' + name + '. Er ist nicht mehr gespeichert.');
      if (naechste) { var z = $('[data-loeschen-auf]', naechste); if (z) z.focus(); }
    });
    A['klasse-loeschen'] = function (form) { $$('[data-beitrag]', liste).forEach(function (b) { b.remove(); }); zaehlen(); form.reset(); };
  }

  /* ---------- Redaktion: Ort bearbeiten, Felder neben der Gerätevorschau ---------- */
  var editor = $('[data-editor]');
  if (editor) {
    if (matchMedia('(max-width: 1099px)').matches) editor.setAttribute('data-ansicht', 'felder');
    var pOrt = $('[data-vorschau-panel="ort"]'), pSpiel = $('[data-vorschau-panel="spiel"]'), fassung = 'standard', spiel = null;
    var ortFuellen = function () {
      $$('[data-vorschau-text]', pOrt).forEach(function (el) {
        var k = fassung === 'einfach' && el.getAttribute('data-vorschau-einfach') ? el.getAttribute('data-vorschau-einfach') : el.getAttribute('data-vorschau-text');
        var f = document.getElementById(k); if (f) el.textContent = f.value;
      });
    };
    var spielFuellen = function () {
      if (!spiel) return;
      var w = function (k) { var el = $('[data-v="' + k + '"]', spiel); return el ? el.value : ''; };
      var setz = function (k, t) { $('[data-vorschau-spiel="' + k + '"]', pSpiel).textContent = t; };
      setz('format', w('format')); setz('titel', w('titel')); setz('aufgabe', fassung === 'einfach' ? w('einfach') : w('aufgabe')); setz('aufloesung', w('aufloesung'));
      $('[data-v-anzeige="titel"]', spiel).textContent = w('titel');
      var s = $('[data-v="item"]', spiel), img = $('[data-vorschau-spiel="item-bild"]', pSpiel);
      if (s && s.value) { img.src = 'bildbeitrag/items/' + s.value + '.webp'; img.hidden = false; setz('item', 'Fundstück: ' + s.options[s.selectedIndex].text.replace(/\s*\(.*\)$/, '')); }
      else { img.hidden = true; setz('item', 'Noch kein Fundstück gewählt'); }
    };
    var ortZeigen = function () { spiel = null; pOrt.hidden = false; pSpiel.hidden = true; ortFuellen(); };
    var spielZeigen = function (d) { spiel = d; pOrt.hidden = true; pSpiel.hidden = false; spielFuellen(); };
    var mit = function (e) {
      var d = e.target.closest('[data-spiel]');
      if (d) { if (spiel !== d) spielZeigen(d); else spielFuellen(); }
      else if (e.target.closest('[data-vorschau-gruppe="ort"]')) { if (spiel) ortZeigen(); else ortFuellen(); }
    };
    editor.addEventListener('input', mit); editor.addEventListener('change', mit); editor.addEventListener('focusin', mit);
    $$('details[data-spiel]').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) spielZeigen(d); }); });
    $$('[data-fassung]').forEach(function (k) { k.addEventListener('vw-wahl', function () { fassung = k.getAttribute('data-fassung'); if (spiel) spielFuellen(); else ortFuellen(); }); });
    $$('[data-editor-ansicht]').forEach(function (k) { k.addEventListener('vw-wahl', function () { editor.setAttribute('data-ansicht', k.getAttribute('data-editor-ansicht')); }); });
    var ziel = location.hash && document.getElementById(location.hash.slice(1));
    if (ziel && ziel.tagName === 'DETAILS') { ziel.open = true; spielZeigen(ziel); setTimeout(function () { ziel.scrollIntoView({ block: 'start' }); }, 0); }
    else if (ziel) setTimeout(function () { ziel.scrollIntoView({ block: 'center' }); ziel.focus(); }, 0);
    $$('[data-vorlesen]').forEach(function (k) {
      k.addEventListener('click', function () {
        if (!('speechSynthesis' in window)) { VW.meldung('Dieses Gerät hat keine Vorlese-Stimme.', 'fehler'); return; }
        var u = new SpeechSynthesisUtterance(document.getElementById(k.getAttribute('data-vorlesen')).value); u.lang = 'de-DE';
        speechSynthesis.cancel(); speechSynthesis.speak(u); VW.ansagen('Vorlese-Probe läuft');
      });
    });
  }
  $$('[data-entwurf-speichern]').forEach(function (k) {
    k.addEventListener('click', function () { VW.meldung('Entwurf gespeichert, heute ' + VW.jetzt() + '. Gruppen spielen weiter die live-Fassung.'); });
  });
  A.veroeffentlichen = function (form) {
    $$('.vw-spiel summary .vw-zustand').forEach(function (z) { z.outerHTML = zustandPill('live', 'Live'); });
    try {
      localStorage.setItem('klassesachsen-redaktion', JSON.stringify({ ort: form.getAttribute('data-ort'), name: $('#ort-name').value, satz: $('#ort-satz').value,
        einfach: $('#ort-einfach').value, zeit: Number($('#ort-zeit').value), stand: new Date().toISOString() }));
    } catch (fehler) { return 'Veröffentlicht. Dieser Browser speichert nichts, darum zeigt die Spielansicht weiter die vorige Fassung.'; }
    return null;
  };
  $$('[data-bild-datei]').forEach(function (input) {
    input.addEventListener('change', function () {
      var r = VW.dateiPruefen(input), feld = input.closest('[data-feld]') || input.closest('.vw-karte'), st = feld && $('[data-bild-stand]', feld);
      if (!r) return;
      if (r.fehler) { VW.feldFehler(input, r.fehler); if (!$('.vw-fehlertext', feld || document)) VW.meldung(r.fehler, 'fehler'); if (st) st.textContent = ''; return; }
      VW.feldOk(input);
      // Eine alte Fehlermeldung zur Datei verschwindet, sobald eine passende Datei gewählt ist
      var m = $('#inhalt [data-meldung]'); if (m && m.getAttribute('data-art') === 'fehler') { m.innerHTML = ''; m.removeAttribute('data-art'); }
      if (input.closest('#gestaltung-form') && r.datei.size < 400000) {
        var leser = new FileReader(); leser.onload = function () { input.setAttribute('data-inhalt', '1'); input.datenUrl = leser.result; }; leser.readAsDataURL(r.datei);
      }
      var url = URL.createObjectURL(r.datei), satz = r.datei.name + ', ' + VW.groesse(r.datei.size) + ': bereit. Wird mit dem Entwurf gespeichert.';
      if (st) st.textContent = satz; else VW.ansagen(satz);
      var alt = feld && $('.vw-bild-jetzt, .vw-figur img, .vw-sbg', feld.closest('.vw-karte') || feld);
      if (alt) alt.src = url;
      var vor = $('[data-vorschau-bild]'); if (vor && input.id === 'ort-bild') vor.src = url;
    });
  });

  /* ---------- Redaktion: Ort anlegen ---------- */
  A['ort-anlegen'] = function (form) {
    var orte = $('[data-orte]'), name = $('#ort-name', form).value.trim(), code = $('#ort-code', form).value.trim().toUpperCase();
    var li = document.createElement('li'); li.className = 'vw-karte vw-ortzeile';
    li.innerHTML = '<span class="vw-umriss vw-ortzeile-bild" aria-hidden="true">Bild folgt</span><div class="vw-ortzeile-text"><p class="vw-marke">Neuer Ort</p><h3>' + esc(name) +
      '</h3><p class="vw-leise">Noch ohne Stationskarte und Minispiele.</p></div><dl class="vw-daten"><div><dt>Zustand</dt><dd>' + zustandPill('entwurf', 'Entwurf') +
      '</dd></div><div><dt>Zeitbedarf</dt><dd>' + esc($('#ort-zeit', form).value) + ' Min.</dd></div><div><dt>Stationscode</dt><dd class="vw-code">' + esc(code) + '</dd></div></dl>';
    orte.appendChild(li); $('[data-orte-zahl]').textContent = $$('.vw-ortzeile', orte).length;
    var feld = $('#ort-code', form); feld.setAttribute('data-vergeben', feld.getAttribute('data-vergeben') + ' ' + code);
    form.reset(); return 'Ort angelegt: ' + name + '. Als Entwurf, nur in der Redaktion sichtbar.';
  };

  /* ---------- Redaktion: Import, Versionen ---------- */
  var paket = $('[data-paket]');
  if (paket) {
    var form = paket.closest('form'), dateien = $('[data-dateien]', form);
    var zeile = function (name, groesse, text, fehler) {
      dateien.innerHTML = '<li' + (fehler ? ' data-stand="fehler"' : '') + '>' + sym(fehler ? 'warnung' : 'daten') + '<span><b>' + esc(name) + '</b> · ' + esc(groesse) + '</span><span>' + esc(text) + '</span></li>';
    };
    paket.addEventListener('change', function () {
      var r = VW.dateiPruefen(paket); form.removeAttribute('data-beispiel'); if (!r) return;
      if (r.fehler) { VW.feldFehler(paket, r.fehler); zeile(r.datei.name, VW.groesse(r.datei.size), 'nicht möglich', true); return; }
      VW.feldOk(paket); zeile(r.datei.name, VW.groesse(r.datei.size), 'bereit zur Prüfung');
    });
    $('[data-beispielpaket]', form).addEventListener('click', function () {
      form.setAttribute('data-beispiel', ''); paket.value = ''; VW.feldOk(paket); zeile('pillnitz-stationen.zip', '18,4 MB', 'bereit zur Prüfung');
      VW.ansagen('Paket pillnitz-stationen.zip gewählt');
    });
    A['import-pruefen'] = function () {
      $('.vw-ergebnis .vw-marke').textContent = 'Letzte Prüfung · gerade eben';
      var li = $('li', dateien); if (li) li.lastElementChild.textContent = 'geprüft: 2 Fehler';
      return null;
    };
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[aria-disabled="true"][data-gesperrt]');
    if (g) { var t = $('[data-gesperrt-text]', g.parentNode); if (t) t.textContent = g.getAttribute('data-gesperrt'); }
  });
  var zDlg = $('#zurueck-dialog'), zZeile = null;
  if (zDlg) {
    // Delegiert: auch die nach einem Zurückrollen neu gesetzten Knöpfe wirken
    document.addEventListener('click', function (e) {
      var k = e.target.closest('[data-zurueck]'); if (!k) return;
      zZeile = k.closest('tr');
      $('[data-zurueck-satz]', zDlg).textContent = '„' + k.getAttribute('data-zurueck') + '“, Version ' + k.getAttribute('data-zurueck-version') + ' wird wieder live. Die neuere Version bleibt im Verlauf und lässt sich genauso zurückholen.';
      VW.dialogAuf(zDlg, k);
    });
    $('[data-zurueck-ja]', zDlg).addEventListener('click', function () {
      var name = zZeile.querySelector('th').textContent;
      $$('tbody tr').forEach(function (tr) {
        if (tr.querySelector('th').textContent !== name || !tr.querySelector('[data-zustand="live"]')) return;
        var v = tr.cells[1].textContent.replace(/\D/g, '');
        tr.cells[4].innerHTML = zustandPill('abgeloest', 'Abgelöst');
        tr.cells[5].innerHTML = '<button type="button" class="vw-knopf vw-knopf--klein" data-zurueck="' + esc(name) + '" data-zurueck-version="' + v + '">' + sym('rueck') + '<span>Zurückrollen</span></button>';
      });
      zZeile.cells[4].innerHTML = zustandPill('live', 'Live'); zZeile.cells[5].innerHTML = '<span class="vw-leise">–</span>';
      VW.dialogZu(zDlg); VW.meldung('Zurückgerollt: ' + name + ', ' + zZeile.cells[1].textContent + ' ist wieder live.');
    });
  }

  /* ---------- Redaktion: Items und Regeln ---------- */
  var iDlg = $('#item-dialog'), iAktuell = null;
  if (iDlg) {
    var oeffnen = function (k, daten) {
      iAktuell = daten ? k.getAttribute('data-item-bearbeiten') : null;
      $('#item-dialog-titel').textContent = daten ? 'Item bearbeiten' : 'Item anlegen';
      VW.feldSetzen($('#item-name'), daten ? k.getAttribute('data-name') : ''); $('#item-feld').value = daten ? k.getAttribute('data-feld') : 'macht';
      $('#item-ort').value = daten ? k.getAttribute('data-ort') : 'albrechtsburg'; VW.feldSetzen($('#item-satz'), daten ? k.getAttribute('data-satz') : '');
      $('.vw-fehlerliste', iDlg).hidden = true; VW.dialogAuf(iDlg, k);
    };
    $$('[data-item-bearbeiten]').forEach(function (k) { k.addEventListener('click', function () { oeffnen(k, true); }); });
    $$('[data-item-neu]').forEach(function (k) { k.addEventListener('click', function () { oeffnen(k, false); }); });
    A['item-speichern'] = function () {
      var name = $('#item-name').value.trim();
      if (!iAktuell) {
        // Neues Item als Karte in der Spalte seines Felds; Spalten stehen in der Reihenfolge der Feldauswahl
        var wahl = $('#item-feld'), spalte = $$('.vw-feldspalte')[wahl.selectedIndex], ortWahl = $('#item-ort');
        if (spalte) {
          var id = 'neu-' + Date.now().toString(36), satz = $('#item-satz').value.trim();
          var li = document.createElement('li'); li.className = 'vw-item'; li.setAttribute('data-item', id);
          li.innerHTML = '<span class="vw-umriss vw-item-umriss" aria-hidden="true">Bild folgt</span><p class="vw-item-name" data-item-name>' + esc(name) + '</p>'
            + '<p class="vw-leise">' + esc(ortWahl.options[ortWahl.selectedIndex].text) + ' · neu, Entwurf</p>'
            + '<button type="button" class="vw-knopf vw-knopf--klein" data-item-bearbeiten="' + id + '" data-name="' + esc(name) + '" data-feld="' + esc(wahl.value) + '" data-ort="' + esc(ortWahl.value) + '" data-satz="' + esc(satz) + '">'
            + sym('stift') + '<span>Bearbeiten<span class="sr"> ' + esc(name) + '</span></span></button>';
          $('ul', spalte).appendChild(li);
          $('[data-item-bearbeiten]', li).addEventListener('click', function () { oeffnen(this, true); });
          var n = $$('.vw-item', spalte).length; $('.vw-anzahl', spalte).textContent = n + (n === 1 ? ' Fundstück' : ' Fundstücke');
          li.scrollIntoView({ block: 'center' });
        }
        return 'Item angelegt: ' + name + '. Bis ein Bild da ist, zeigt die Collage einen Umriss.';
      }
      var karte = $('[data-item="' + iAktuell + '"]'); $('[data-item-name]', karte).textContent = name;
      var k = $('[data-item-bearbeiten]', karte); k.setAttribute('data-name', name); k.setAttribute('data-satz', $('#item-satz').value); k.setAttribute('data-feld', $('#item-feld').value);
      return 'Item gespeichert: ' + name + '.';
    };
  }
  $$('[data-regler]').forEach(function (r) { var o = $('[data-regler-wert]', r.parentNode); r.addEventListener('input', function () { o.textContent = r.value + ' %'; }); });

  /* ---------- Redaktion: Gestaltung ---------- */
  $$('[data-wortliste]').forEach(function (t) {
    var ul = document.getElementById(t.getAttribute('data-tags'));
    t.addEventListener('input', VW.entprellen(function () {
      ul.innerHTML = t.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    }, 300));
  });
  var wSchalter = $('[data-wartung-schalter]'), wVor = $('[data-wartung-vorschau]');
  if (wSchalter && wVor) {
    wSchalter.addEventListener('change', function () { wVor.hidden = !wSchalter.checked; });
    $('[data-wartung-text]').addEventListener('input', function (e) { $('[data-wartung-vorschau-text]').textContent = e.target.value; });
  }

  /* ---------- Redaktion: Archiv sperren, Exporte ---------- */
  var sDlg = $('#sperren-dialog'), sKarte = null;
  var sperrenSetzen = function (karte, gesperrt) {
    var k = $('[data-sperren]', karte);
    karte.setAttribute('data-filter-galerie', gesperrt ? 'nein' : 'ja');
    $('[data-galerie-stand]', karte).innerHTML = gesperrt ? zustandPill('gesperrt', 'Gesperrt') : zustandPill('live', 'In der Galerie');
    k.setAttribute('data-gesperrt', gesperrt ? 'ja' : 'nein'); k.className = 'vw-knopf' + (gesperrt ? '' : ' vw-knopf--gefahr');
    k.innerHTML = sym(gesperrt ? 'auge' : 'sperre') + '<span>' + (gesperrt ? 'Entsperren' : 'Sperren') + '</span>';
  };
  if (sDlg) {
    document.addEventListener('click', function (e) {
      var k = e.target.closest('[data-sperren]'); if (!k) return;
      sKarte = k.closest('[data-archiv]');
      if (k.getAttribute('data-gesperrt') === 'ja') { sperrenSetzen(sKarte, false); VW.meldung(sKarte.getAttribute('data-archiv') + ' ist wieder in der Galerie und in der Schnittstelle.'); return; }
      $('[data-sperren-satz]', sDlg).textContent = sKarte.getAttribute('data-archiv') + ' verschwindet sofort aus der Ausstellung und aus der Schnittstelle. Im Archiv bleibt das Bild erhalten.';
      VW.dialogAuf(sDlg, k);
    });
    $('[data-sperren-ja]', sDlg).addEventListener('click', function () {
      sperrenSetzen(sKarte, true); VW.dialogZu(sDlg); VW.meldung('Gesperrt: ' + sKarte.getAttribute('data-archiv') + '. Die Sperre steht im Protokoll.');
    });
  }
  var beitragJson = function (karte) {
    return { kennung: karte.getAttribute('data-archiv'), ort: karte.getAttribute('data-filter-ort'), galerie: karte.getAttribute('data-filter-galerie') === 'ja',
      bauplan: ($('.vw-beitragsbild', karte).getAttribute('aria-label').split(': ')[1] || '').split(', ').filter(Boolean) };
  };
  document.addEventListener('click', function (e) {
    var k = e.target.closest('[data-export]'); if (!k) return;
    var art = k.getAttribute('data-export'), name, inhalt, typ = 'application/json';
    if (art === 'gesamt') { name = 'klassesachsen-bildbeitraege-' + heute() + '.json'; inhalt = JSON.stringify($$('[data-archiv]').map(beitragJson), null, 2); }
    else if (art === 'einzeln') { var id = k.getAttribute('data-kennung'); name = id + '.json'; inhalt = JSON.stringify(beitragJson($('[data-archiv="' + id + '"]')), null, 2); }
    else if (art === 'auswertung') {
      typ = 'text/csv'; name = 'klassesachsen-auswertung-' + heute() + '.csv';
      inhalt = 'minispiel;gestartet;beendet;abschluss;dauer_min\n' + $$('.vw-auswertung tbody tr').filter(function (tr) { return !tr.hidden; }).map(function (tr) {
        return [$('b', tr.cells[0]).textContent].concat([1, 2, 3, 4].map(function (i) { return $('b', tr.cells[i]) ? $('b', tr.cells[i]).textContent : tr.cells[i].textContent; })).map(function (x) { return x.replace(/\s*(%|Min\.)$/, '').replace(/\./g, '').trim(); }).join(';');
      }).join('\n');
    } else {
      var csv = /CSV/.test(k.getAttribute('data-format')); typ = csv ? 'text/csv' : 'application/json';
      name = 'klassesachsen-' + k.getAttribute('data-name').toLowerCase().replace(/[^a-zäöüß]+/g, '-') + '-' + heute() + (csv ? '.csv' : '.json');
      // Inhalt aus den Beispieldaten der Seite; Protokolle aus dem sichtbaren Löschprotokoll
      var alle = {}; try { alle = JSON.parse(($('#vw-exportdaten') || {}).textContent || '{}'); } catch (fehler) { alle = {}; }
      var art2 = k.getAttribute('data-name'), daten = alle[art2];
      if (art2 === 'Protokolle') daten = $$('[data-protokoll] li').map(function (li) { return { zeit: $('.vw-zeit', li).textContent, eintrag: li.lastElementChild.textContent }; });
      var zelle = function (x) { x = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x); return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
      if (csv) {
        var zeilen = Array.isArray(daten) ? daten : [];
        var spalten = zeilen.length ? Object.keys(zeilen[0]) : ['eintrag'];
        inhalt = '﻿' + spalten.join(';') + '\n' + zeilen.map(function (z) { return spalten.map(function (s) { return zelle(z[s]); }).join(';'); }).join('\n') + '\n';
      } else inhalt = JSON.stringify({ art: art2, stand: heute(), daten: daten || [] }, null, 2);
    }
    VW.herunterladen(name, inhalt, typ); VW.meldung('Export erstellt: ' + name + '.');
  });

  /* ---------- Redaktion: Wartung, Zugänge, Löschfristen ---------- */
  A.wartung = function (form) {
    var d = new Date($('#w-datum', form).value + 'T12:00'), tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    var text = tage[d.getDay()] + ', ' + d.getDate() + '.' + (d.getMonth() + 1) + '., ' + $('#w-von', form).value + ' bis ' + $('#w-bis', form).value + ' Uhr';
    var ul = $('[data-wartungen]'); $$('.vw-leise', ul).forEach(function (x) { x.remove(); });
    ul.insertAdjacentHTML('beforeend', '<li>' + esc(text) + '</li>');
    // Hinweis in der App: gilt bis zum Ende der Wartung; im Produkt verteilt ihn der Server
    try { localStorage.setItem('klassesachsen-wartung', JSON.stringify({ text: text, bis: new Date(d.getTime() + 18 * 3600000).toISOString() })); } catch (fehler) { form.reset(); return 'Wartung angekündigt: ' + text + '. Dieser Browser speichert nichts, darum fehlt der Hinweis in der App.'; }
    form.reset();
    return 'Wartung angekündigt: ' + text + '. Der Hinweis steht ab sofort in der App.';
  };
  A.zugang = function (form) {
    var r = $('input[name="z-rolle"]:checked', form), z = $('[data-zugaenge="' + r.value + '"]');
    if (z) z.textContent = (parseInt(z.textContent, 10) + 1) + ' Zugänge';
    var mail = $('#z-mail', form).value.trim(); form.reset();
    return 'Einladung an ' + mail + ' verschickt. Der Zugang gilt nach Einrichtung des zweiten Faktors.';
  };
  A.frist = function (form) {
    var w = $('#frist-gruppen', form).value;
    $('[data-protokoll]', form).insertAdjacentHTML('afterbegin', '<li><span class="vw-zeit">heute, ' + VW.jetzt() + '</span><span>Löschfrist Gruppendaten auf ' + w + ' Wochen nach der Quest gesetzt.</span></li>');
    return null;
  };

  // Gestaltung veröffentlichen: Figurname und Logo kommen in der App an (stil/erscheinungsbild.js liest sie)
  A.gestaltung = function (form) {
    var g = { figur: ($('#figur-name', form) || {}).value ? $('#figur-name', form).value.trim() : 'Ruprecht', stand: new Date().toISOString() };
    var logo = $$('input[data-bild-datei]', form).filter(function (i) { return i.datenUrl && /svg|png/.test(i.getAttribute('accept') || '') && !/webp/.test(i.getAttribute('accept') || ''); })[0];
    if (logo) g.logo = logo.datenUrl;
    try {
      var alt = JSON.parse(localStorage.getItem('klassesachsen-gestaltung') || 'null');
      if (!g.logo && alt && alt.logo) g.logo = alt.logo;
      localStorage.setItem('klassesachsen-gestaltung', JSON.stringify(g));
    } catch (fehler) { return 'Veröffentlicht. Dieser Browser speichert nichts, darum zeigt die App weiter den vorigen Stand.'; }
    return 'Erscheinungsbild veröffentlicht. Die App zeigt „' + g.figur + '“' + (g.logo ? ' und das neue Logo' : '') + ' ab dem nächsten Öffnen.';
  };

  // Lehrkraft: Schullogin als vorbereitete Schnittstelle
  $$('[data-schullogin]').forEach(function (k) {
    k.addEventListener('click', function () { var h = $('[data-schullogin-hinweis]'); if (h) { h.hidden = false; VW.ansagen(h.textContent); } });
  });

  // Gestaltung: Kontakt bei Störungen, Vorschau wie in der App unter Hilfe
  (function () {
    var mail = $('#kontakt-mail'), tel = $('#kontakt-tel');
    if (!mail || !tel) return;
    function zeigen() {
      $('[data-kontakt-mail]').textContent = mail.value.trim() || 'E-Mail fehlt';
      var t = tel.value.trim();
      $('[data-kontakt-tel]').textContent = t;
      $('[data-kontakt-tel-zeile]').hidden = !t;
      $('[data-kontakt-ohne-tel]').hidden = !!t;
    }
    mail.addEventListener('input', zeigen); tel.addEventListener('input', zeigen); zeigen();
  })();
})();

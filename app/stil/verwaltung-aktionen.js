/* klasseSachsen · Arbeitsansichten, Aktionen je Ansicht: Zeitwahl und Laden für den Ausflug, Gruppen und Codes, Bildbeiträge
   löschen, Ort anlegen, Import, Items, Gestaltung, Archiv, Betrieb, Rollen, Auswertung. Ort bearbeiten: verwaltung-ort.js.
   Baut auf verwaltung.js (window.klasseSachsenVw). Speichert nur im Browser (localStorage). */
(function () {
  'use strict';
  var VW = window.klasseSachsenVw;
  if (!VW) return;
  var $ = VW.$, $$ = VW.$$, esc = VW.esc, sym = VW.symbol, A = VW.aktionen;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heute = function () { return new Date().toISOString().slice(0, 10); };
  var zustandPill = function (z, text) { return '<span class="vw-zustand" data-zustand="' + z + '">' + esc(text) + '</span>'; };
  var navZahl = function (href, n) { var a = $('.vw-seitenleiste a[href="' + href + '"]'), z = a && ($('.vw-zahl > span[aria-hidden]', a) || $('.vw-zahl', a)); if (z) z.textContent = n; if (a && a.hasAttribute('aria-label')) a.setAttribute('aria-label', a.getAttribute('aria-label').replace(/\d+/, n)); };

  /* ---------- Lehrkraft: Zeitrahmen (Pläne blendet CSS über :has um), Adresse ?zeit= ---------- */
  var zeitRadios = $$('input[data-zeitwahl]');
  var planZeichnen = function (r) {
    var d = JSON.parse(r.getAttribute('data-plan-daten')), ziel = $('[data-plaene]'), b = d.balken;
    ziel.innerHTML = '<div class="vw-plan" data-plan="' + d.id + '"><div class="vw-plan-kopf"><h3 id="plan-name">' + esc(d.name) + ' · ' + d.minuten + ' Minuten</h3>' +
      '<p class="vw-plan-summe"><span><i class="t-spiel"></i><b>' + d.spiele + '</b> Min. Minispiele</span><span><i class="t-rest"></i><b>' + d.uebrig + '</b> Min. übrige Schritte</span><span><i class="t-puffer"></i><b>' + d.rest + '</b> Min. Puffer</span></p></div>' +
      '<div class="vw-zeitbalken" role="img" aria-label="' + esc(d.label) + '"><span class="t-spiel" style="width:' + b[0] / 10 + '%"></span><span class="t-rest" style="width:' + b[1] / 10 + '%"></span><span class="t-puffer" style="width:' + b[2] / 10 + '%"></span></div>' +
      '<ol class="vw-ablauf">' + d.schritte.map(function (x) {
        return '<li class="vw-schritt' + (x.art === 'spiel' ? ' vw-schritt--spiel' : x.art === 'rest' ? ' vw-schritt--rest' : '') + '" data-art="' + x.art + '"><span class="vw-zeit">' + x.zeit + '</span>' +
          '<span class="vw-schritt-bild' + (x.bild.indexOf('<img') === 0 ? '' : ' vw-schritt-symbol') + '">' + x.bild + '</span><div><p class="vw-schritt-titel">' + esc(x.titel) + '</p><p class="vw-leise">' + esc(x.satz) + '</p>' + (x.vorher ? '<p class="vw-leise vw-vorher">' + esc(x.vorher) + '</p>' : '') + '</div><span class="vw-dauer">' + x.dauer + ' Min.</span></li>';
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

  /* ---------- Lehrkraft: eingegebene Klasse überall (Kopf, Druckblatt, Löschen) und nach dem Neuladen erhalten
     (Durchlauf 17.12.2026b, Schritt 3; localStorage „klassesachsen-klasse“) ---------- */
  (function klasseMerken() {
    if (!/lehrkraft/.test(window.location.pathname)) return;
    var SCHLUESSEL = 'klassesachsen-klasse', aktuell = '7b', gespeichert = null;
    try { gespeichert = window.localStorage.getItem(SCHLUESSEL); } catch (fehler) { gespeichert = null; }
    var muster = function (w) { return new RegExp('(Klasse:? )' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\wäöüß])', 'g'); };
    function setzen(neu) {
      neu = neu.trim();
      if (!neu || neu === aktuell) return;
      var lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), knoten, alle = [];
      while ((knoten = lauf.nextNode())) alle.push(knoten);
      alle.forEach(function (k) { var n = k.nodeValue.replace(muster(aktuell), '$1' + neu); if (n !== k.nodeValue) k.nodeValue = n; });
      $$('[data-erfolg], [data-gleich-fehler]').forEach(function (el) {
        ['data-erfolg', 'data-gleich-fehler'].forEach(function (a) { var v = el.getAttribute(a); if (v) el.setAttribute(a, v.replace(muster(aktuell), '$1' + neu)); });
      });
      $$('[data-gleich]').forEach(function (el) { if (el.getAttribute('data-gleich').toLowerCase() === aktuell.toLowerCase()) el.setAttribute('data-gleich', neu); });
      aktuell = neu;
    }
    var feld = document.getElementById('klasse');
    if (gespeichert) { setzen(gespeichert); if (feld) feld.value = gespeichert; }
    if (feld) feld.addEventListener('input', function () {
      var v = feld.value.trim();
      if (!v) return;
      try { window.localStorage.setItem(SCHLUESSEL, v); } catch (fehler) { VW.ansagen('Speichern geht gerade nicht.'); }
      setzen(v);
    });
  })();

  /* ---------- Lehrkraft: Bildbeiträge einzeln löschen, Klasse löschen ---------- */
  var liste = $('[data-beitraege]');
  if (liste) {
    var dlg = $('#loeschen-dialog'), aktuell = null;
    /* Das gelöschte Bild verschwindet auch bei der Gruppe; die Marke „geloescht“ sagt ihr in bildbeitrag/freigabe.js, was sie tun kann */
    var eigenesLoeschen = function () {
      try {
        var L = window.localStorage, kopie = JSON.parse(L.getItem('klassesachsen-beitrag-lehrkraft') || 'null'), b = JSON.parse(L.getItem('klassesachsen-beitrag') || 'null');
        L.removeItem('klassesachsen-beitrag-lehrkraft');
        if (b && kopie && b.kennung === kopie.kennung) L.setItem('klassesachsen-beitrag', JSON.stringify({ v: 1, kennung: b.kennung, zeitpunkt: new Date().toISOString(), zustand: 'geloescht' }));
      } catch (fehler) { VW.ansagen('Speichern geht gerade nicht.'); }
    };
    /* Eben am Gruppengerät freigegebenes Bild (bildbeitrag/freigabe.js speichert eine Vorschau auf dem Gerät) steht vorn in der
       Liste (Durchlauf 17.12.2026b, Schritt 9) */
    (function eigenesBild() {
      var e = null;
      try { e = JSON.parse(window.localStorage.getItem('klassesachsen-beitrag-lehrkraft') || 'null'); } catch (fehler) { e = null; }
      if (!e || !e.bild || !/^data:image\//.test(e.bild)) return;
      var name = e.team ? 'Gruppe ' + e.team : 'Eure Gruppe', d = new Date(e.zeit || Date.now());
      var zeit = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      var li = document.createElement('li');
      li.className = 'vw-karte vw-beitrag'; li.setAttribute('data-beitrag', 'eigen'); li.setAttribute('data-beitrag-eigen', '');
      var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var bild = '<img class="vw-beitragsbild" src="' + e.bild + '" width="640" height="640" alt="Bildbeitrag der ' + esc(name) + '" decoding="async">';
      li.innerHTML = bild + '<div class="vw-beitrag-text"><p class="vw-beitrag-titel">' + esc(name) + '</p><p class="vw-leise">Freigegeben heute, ' + zeit + ' · 6 von 6 Feldern</p></div>'
        + '<div class="vw-beitrag-aktionen"><button type="button" class="vw-knopf" data-dialog-auf="ansehen-eigen"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-auge"/></svg><span>Ansehen</span></button>'
        + '<button type="button" class="vw-knopf vw-knopf--gefahr" data-loeschen-auf="eigen" data-name="' + esc(name) + '"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-muell"/></svg><span>Löschen</span></button></div>'
        + '<dialog class="vw-dialog" id="ansehen-eigen" aria-labelledby="ansehen-eigen-titel"><div class="vw-dialog-kopf"><h2 id="ansehen-eigen-titel">Bildbeitrag der ' + esc(name) + '</h2>'
        + '<button type="button" class="vw-rund" data-dialog-zu aria-label="Schließen"><svg class="i" aria-hidden="true" focusable="false"><use href="#i-zu"/></svg></button></div>'
        + '<div class="vw-dialog-inhalt" tabindex="0" role="region" aria-labelledby="ansehen-eigen-titel">' + bild + '</div></dialog>';
      liste.insertBefore(li, liste.firstChild);
    })();
    var zaehlen = function () {
      var n = $$('[data-beitrag]', liste).length; $('[data-beitrag-zahl]').textContent = n; navZahl('lehrkraft-freigabe.html', n);
      $('[data-leer]').hidden = n > 0; liste.hidden = n === 0;
    };
    if ($('[data-beitrag-eigen]', liste)) zaehlen();
    liste.addEventListener('click', function (e) {
      var k = e.target.closest('[data-loeschen-auf]'); if (!k) return;
      aktuell = k.closest('[data-beitrag]');
      $('[data-loeschen-satz]', dlg).textContent = 'Der Bildbeitrag der ' + k.getAttribute('data-name') + ' wird sofort gelöscht, auch aus dem Archiv. Das lässt sich nicht rückgängig machen.';
      VW.dialogAuf(dlg, k);
    });
    $('[data-loeschen-ja]', dlg).addEventListener('click', function () {
      if (!aktuell) return;
      var name = $('[data-loeschen-auf]', aktuell).getAttribute('data-name'), naechste = aktuell.nextElementSibling || aktuell.previousElementSibling;
      if (aktuell.hasAttribute('data-beitrag-eigen')) eigenesLoeschen();
      aktuell.remove(); aktuell = null; VW.dialogZu(dlg); zaehlen();
      VW.meldung('Gelöscht: Bildbeitrag der ' + name + '. Er ist nicht mehr gespeichert.');
      if (naechste) { var z = $('[data-loeschen-auf]', naechste); if (z) z.focus(); }
    });
    A['klasse-loeschen'] = function (form) { $$('[data-beitrag]', liste).forEach(function (b) { b.remove(); }); zaehlen(); form.reset(); };
  }

  /* ---------- Redaktion: Bild ersetzen (Ort, Gestaltung, Items); Ort bearbeiten: verwaltung-ort.js ---------- */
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
    var felderZaehlen = function () {
      $$('[data-filter-wert^="feld:"]').forEach(function (c) {
        var f = c.getAttribute('data-filter-wert').slice(5); $('.vw-chip-zahl', c).textContent = $$(f === 'alle' ? '[data-item]' : '[data-item][data-filter-feld="' + f + '"]').length;
      });
    };
    A['item-speichern'] = function () {
      var name = $('#item-name').value.trim();
      if (!iAktuell) {
        // Neues Item als Karte hinter dem letzten seines Felds
        var wahl = $('#item-feld'), raster = $('.vw-itemraster'), ortWahl = $('#item-ort');
        if (raster) {
          var id = 'neu-' + Date.now().toString(36), satz = $('#item-satz').value.trim();
          var li = document.createElement('li'); li.className = 'vw-karte vw-item'; li.setAttribute('data-item', id); li.setAttribute('data-filter-ort', ortWahl.value); li.setAttribute('data-filter-feld', wahl.value);
          li.innerHTML = '<span class="vw-item-bild"><span class="vw-umriss vw-item-umriss" aria-hidden="true">Bild folgt</span></span><p class="vw-marke" data-item-feld>' + esc(wahl.options[wahl.selectedIndex].text) + '</p><p class="vw-item-name" data-item-name>' + esc(name) + '</p>'
            + '<p class="vw-leise">' + esc(ortWahl.options[ortWahl.selectedIndex].text) + ' · neu, Entwurf</p>'
            + '<button type="button" class="vw-knopf vw-knopf--klein" data-item-bearbeiten="' + id + '" data-name="' + esc(name) + '" data-feld="' + esc(wahl.value) + '" data-ort="' + esc(ortWahl.value) + '" data-satz="' + esc(satz) + '">'
            + sym('stift') + '<span>Bearbeiten<span class="sr"> ' + esc(name) + '</span></span></button>';
          var gleiche = $$('[data-item][data-filter-feld="' + wahl.value + '"]', raster);
          raster.insertBefore(li, gleiche.length ? gleiche[gleiche.length - 1].nextSibling : $('.vw-item-neu', raster));
          $('[data-item-bearbeiten]', li).addEventListener('click', function () { oeffnen(this, true); });
          felderZaehlen();
          li.scrollIntoView({ block: 'center' });
        }
        return 'Item angelegt: ' + name + '. Bis ein Bild da ist, zeigt die Collage einen Umriss.';
      }
      var karte = $('[data-item="' + iAktuell + '"]'); $('[data-item-name]', karte).textContent = name;
      var k = $('[data-item-bearbeiten]', karte); k.setAttribute('data-name', name); k.setAttribute('data-satz', $('#item-satz').value); k.setAttribute('data-feld', $('#item-feld').value);
      var fw = $('#item-feld'); karte.setAttribute('data-filter-feld', fw.value); $('[data-item-feld]', karte).textContent = fw.options[fw.selectedIndex].text; felderZaehlen();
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
  // Bauplan aus der Feldliste im Detaildialog (das Bild trägt seit dem Umbau alt statt aria-label)
  var beitragJson = function (karte) {
    var id = karte.getAttribute('data-archiv'), dlg = document.getElementById('d-' + id), bild = $('.vw-beitragsbild', karte);
    return { kennung: id, ort: karte.getAttribute('data-filter-ort'), galerie: karte.getAttribute('data-filter-galerie') === 'ja',
      bild: 'bilder/' + id + '.png', quelle: bild ? bild.getAttribute('src') : null,
      bauplan: dlg ? $$('.vw-feldliste li', dlg).map(function (li) { return { feld: $('.vw-leise', li).textContent, item: $('b', li).textContent }; }) : [] };
  };
  /* Archiv (ZIP, ohne Kompression) mit JSON und PNG-Bildern, ohne Zusatzpaket */
  var CRC = []; (function () { for (var n = 0; n < 256; n++) { var c = n; for (var j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } })();
  var crc32 = function (b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  var zipBlob = function (dateien) {
    var enc = new TextEncoder(), teile = [], zentral = [], pos = 0, zgr = 0, d = new Date();
    var zeit = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), datum = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    dateien.forEach(function (f) {
      var n = enc.encode(f.name), crc = crc32(f.daten), l = f.daten.length, k = new DataView(new ArrayBuffer(30)), z = new DataView(new ArrayBuffer(46));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [10, zeit, 2], [12, datum, 2], [14, crc, 4], [18, l, 4], [22, l, 4], [26, n.length, 2]]
        .forEach(function (x) { k['setUint' + x[2] * 8](x[0], x[1], true); });
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [12, zeit, 2], [14, datum, 2], [16, crc, 4], [20, l, 4], [24, l, 4], [28, n.length, 2], [42, pos, 4]]
        .forEach(function (x) { z['setUint' + x[2] * 8](x[0], x[1], true); });
      teile.push(new Uint8Array(k.buffer), n, f.daten); zentral.push(new Uint8Array(z.buffer), n);
      pos += 30 + n.length + l; zgr += 46 + n.length;
    });
    var e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, dateien.length, 2], [10, dateien.length, 2], [12, zgr, 4], [16, pos, 4]].forEach(function (x) { e['setUint' + x[2] * 8](x[0], x[1], true); });
    return new Blob(teile.concat(zentral, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  };
  var alsPng = function (src) {
    return new Promise(function (ok, nein) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob(function (b) { if (!b) { nein(new Error('PNG')); return; } b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }, nein); }, 'image/png');
      };
      img.onerror = function () { nein(new Error(src)); };
      img.src = src;
    });
  };
  var bildArchiv = function (knopf, name, json, eintraege) {
    knopf.disabled = true; VW.meldung('Archiv wird erstellt: ' + eintraege.length + ' Bilder als PNG und JSON …');
    Promise.all(eintraege.map(function (x) { return alsPng(x.quelle); })).then(function (pngs) {
      var enc = new TextEncoder(), dateien = [{ name: 'bildbeitraege.json', daten: enc.encode(JSON.stringify(json, null, 2)) }];
      pngs.forEach(function (p, i) { dateien.push({ name: eintraege[i].bild, daten: p }); });
      VW.herunterladen(name, zipBlob(dateien), 'application/zip');
      VW.meldung('Export erstellt: ' + name + ' mit ' + pngs.length + ' Bildern (PNG) und bildbeitraege.json.');
    }).catch(function () { VW.meldung('Export nicht möglich: Ein Bild ließ sich nicht laden. Bitte erneut versuchen.', 'fehler'); })
      .then(function () { knopf.disabled = false; });
  };
  document.addEventListener('click', function (e) {
    var k = e.target.closest('[data-export]'); if (!k) return;
    var art = k.getAttribute('data-export'), name, inhalt, typ = 'application/json';
    if (art === 'gesamt') {
      var liste = $$('[data-archiv]').map(beitragJson);
      bildArchiv(k, 'klassesachsen-bildbeitraege-' + heute() + '.zip',
        { art: 'Bildbeiträge', stand: heute(), daten: liste.map(function (b) { var x = Object.assign({}, b); delete x.quelle; return x; }) }, liste);
      return;
    }
    if (k.getAttribute('data-name') === 'Bildbeiträge') {
      var alleB = {}; try { alleB = JSON.parse(($('#vw-exportdaten') || {}).textContent || '{}'); } catch (fehler) { alleB = {}; }
      var eintr = (alleB['Bildbeiträge'] || []).map(function (b) { return { quelle: b.bild, bild: 'bilder/' + b.kennung + '.png' }; });
      bildArchiv(k, 'klassesachsen-bildbeitraege-' + heute() + '.zip',
        { art: 'Bildbeiträge', stand: heute(), daten: (alleB['Bildbeiträge'] || []).map(function (b) { var x = Object.assign({}, b); x.bild = 'bilder/' + b.kennung + '.png'; return x; }) }, eintr);
      return;
    }
    if (art === 'einzeln') { var id = k.getAttribute('data-kennung'); name = id + '.json'; var bj = beitragJson($('[data-archiv="' + id + '"]')); delete bj.quelle; delete bj.bild; inhalt = JSON.stringify(bj, null, 2); }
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
    $('[data-protokoll]', form).insertAdjacentHTML('afterbegin', '<li><span class="vw-zeit">heute, ' + VW.jetzt() + '</span><span>Löschfrist Gruppendaten auf ' + w + ' Wochen nach der letzten Quest gesetzt.</span></li>');
    return null;
  };

  // Gestaltung veröffentlichen: Figurname und Logo kommen in der App an (stil/erscheinungsbild.js liest sie)
  A.gestaltung = function (form) {
    var g = { figur: ($('#figur-name', form) || {}).value ? $('#figur-name', form).value.trim() : 'Hasel', stand: new Date().toISOString() };
    var logo = $$('input[data-bild-datei]', form).filter(function (i) { return i.datenUrl && /svg|png/.test(i.getAttribute('accept') || '') && !/webp/.test(i.getAttribute('accept') || ''); })[0];
    if (logo) g.logo = logo.datenUrl;
    // Kontakt bei Störungen: Mail und Telefon stehen danach in der Hilfe der App (stil/erscheinungsbild.js)
    var kMail = $('#kontakt-mail', form), kTel = $('#kontakt-tel', form);
    if (kMail && kMail.value.trim()) g.mail = kMail.value.trim();
    if (kTel) g.tel = kTel.value.trim();
    try {
      var alt = JSON.parse(localStorage.getItem('klassesachsen-gestaltung') || 'null');
      if (!g.logo && alt && alt.logo) g.logo = alt.logo;
      localStorage.setItem('klassesachsen-gestaltung', JSON.stringify(g));
    } catch (fehler) { return 'Veröffentlicht. Dieser Browser speichert nichts, darum zeigt die App weiter den vorigen Stand.'; }
    return 'Erscheinungsbild veröffentlicht. Die App zeigt „' + g.figur + '“' + (g.logo ? ' und das neue Logo' : '') + (g.tel ? ', in der Hilfe Telefon ' + g.tel : '') + ' ab dem nächsten Öffnen.';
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

/* klasseSachsen · Redaktion: Entwurf → In Prüfung → Freigegeben, und zurück (Ort bearbeiten; Anzeige auch auf „Orte und Minispiele“).
   Baut auf verwaltung.js (VW) und verwaltung-ort.js auf (dort: Entwurf speichern, Veröffentlichen). Der Prüfschritt steht im Eintrag des
   Entwurfs: „klassesachsen-redaktion-entwurf“ = { <ort>: { felder, stand, zustand: 'pruefung', spiele: [<id>] } }. Ohne zustand ist es
   ein Entwurf. Freigegeben = veröffentlicht, „klassesachsen-redaktion“ = { …, orte: { <ort>: { …, felder, live, stand } } }. */
(function () {
  'use strict';
  var VW = window.klasseSachsenVw;
  if (!VW) return;
  var $ = VW.$, $$ = VW.$$, esc = VW.esc;
  var LIVE = 'klassesachsen-redaktion', ENTWURF = 'klassesachsen-redaktion-entwurf';
  var NAMEN = { live: 'Live', pruefung: 'In Prüfung', entwurf: 'Entwurf' };
  var pille = function (z, text) { return '<span class="vw-zustand" data-zustand="' + z + '">' + esc(text || NAMEN[z]) + '</span>'; };
  var lesen = function (k) { try { return JSON.parse(window.localStorage.getItem(k) || 'null') || {}; } catch (fehler) { return {}; /* kein lesbarer Stand: Ausgangsfassung */ } };
  var schreiben = function (k, o) {
    try { if (Object.keys(o).length) window.localStorage.setItem(k, JSON.stringify(o)); else window.localStorage.removeItem(k); return true; } catch (fehler) { return false; }
  };
  var entwurfVon = function (ort) { return lesen(ENTWURF)[ort] || null; };
  var liveVon = function (ort) { return (lesen(LIVE).orte || {})[ort] || null; };
  var inPruefung = function (e) { return !!e && e.zustand === 'pruefung'; };
  var uhr = function (iso) { var d = new Date(iso), z = function (n) { return String(n).padStart(2, '0'); }; return (d.toDateString() === new Date().toDateString() ? 'heute' : d.getDate() + '.' + (d.getMonth() + 1) + '.') + ', ' + z(d.getHours()) + ':' + z(d.getMinutes()); };

  /* ---------- Geändert: vorher und nachher ----------
     Vergleicht den gespeicherten Entwurf Feld für Feld mit der Live-Fassung: was dieser Browser freigegeben hat, sonst die
     Ausgangsfassung der Seite (defaultValue). Das geänderte Stück im Satz ist markiert. */
  var anfangswert = function (f) { return f.options ? ((Array.prototype.filter.call(f.options, function (o) { return o.defaultSelected; })[0] || f.options[0]).value) : f.defaultValue; };
  var anzeige = function (f, w) { var o = f.options && Array.prototype.filter.call(f.options, function (x) { return x.value === w; })[0]; return (o ? o.text : w).trim() || 'leer'; };
  /** Gemeinsamen Anfang und gemeinsames Ende weglassen, den Rest markieren; ohne Gemeinsames keine Marke */
  function markiert(alt, neu) {
    var x = alt.split(/(\s+)/), y = neu.split(/(\s+)/), v = 0, h = 0, kurz = Math.min(x.length, y.length);
    while (v < kurz && x[v] === y[v]) v++;
    while (h < kurz - v && x[x.length - 1 - h] === y[y.length - 1 - h]) h++;
    return [x, y].map(function (w) {
      var mitte = w.slice(v, w.length - h).join('');
      return v + h && mitte.trim() ? esc(w.slice(0, v).join('')) + '<mark>' + esc(mitte) + '</mark>' + esc(w.slice(w.length - h).join('')) : esc(w.join(''));
    });
  }
  function aenderungen(form, vorher, nachher) {
    return $$('input[id]:not([type="file"]), textarea[id], select[id]', form).map(function (f) {
      var alt = vorher && typeof vorher[f.id] === 'string' ? vorher[f.id] : anfangswert(f), neu = typeof nachher[f.id] === 'string' ? nachher[f.id] : alt;
      if (alt.trim() === neu.trim()) return null;
      var d = f.closest('[data-spiel]'), l = $('label[for="' + f.id + '"]');
      return { feld: (d ? '„' + $('[data-v="titel"]', d).value + '“: ' : '') + l.textContent.trim(), paar: markiert(anzeige(f, alt), anzeige(f, neu)) };
    }).filter(Boolean);
  }

  /* ---------- Ort bearbeiten ---------- */
  function editor(form) {
    var ORT = form.getAttribute('data-ort'), gruppen = $$('fieldset', form), ablauf = $('[data-ablauf]'), seit = 0;
    var speichern = $('[data-entwurf-speichern]'), zurueck = $('[data-zurueck-entwurf]'), veroeffentlichen = VW.aktionen.veroeffentlichen;
    var tafel = $('[data-geaendert]'), standSatz = $('[data-stand-satz]'), standText = $('[data-stand-text]'), freigabeZurueck = $('[data-freigabe-zurueck]');
    var STAND_LIVE = standText.textContent;

    /* Ohne Änderung kein Prüfschritt und kein leerer Entwurf. Geändert heißt: ein Feld weicht von der Live-Fassung ab, oder ein fertiges
       Minispiel-Entwurf geht mit. */
    var jetzt = function () { var w = {}; $$('input[id]:not([type="file"]), textarea[id], select[id]', form).forEach(function (f) { w[f.id] = f.value; }); return w; };
    function fertigeEntwuerfe() {
      var offen = VW.offeneEntwuerfe(form).map(function (o) { return o.spiel; });
      return $$('details[data-entwurf]', form).map(function (d) { return d.getAttribute('data-spiel'); }).filter(function (id) { return offen.indexOf(id) < 0; });
    }
    VW.nichtsGeaendert = function () { var l = liveVon(ORT); return !fertigeEntwuerfe().length && !aenderungen(form, l && l.felder, jetzt()).length; };
    VW.nichtsGeaendertMelden = function () { VW.meldung('Noch nichts geändert. Ändern Sie zuerst ein Feld, zum Beispiel den Satz auf der Karte.', 'hinweis'); };

    /** Minispiele, die mit der Fassung gehen oder Entwurf bleiben (nur in der Prüfung, vorher steht beides am Minispiel) */
    function spielZeilen(e, l) {
      var schonLive = (l && l.live) || [], titel = function (id) { return '„' + $('details[data-spiel="' + id + '"] [data-v="titel"]').value + '“'; };
      return (e.spiele || []).filter(function (id) { return schonLive.indexOf(id) < 0; })
        .map(function (id) { return '<li><p class="vw-geaendert-feld">Minispiel ' + esc(titel(id)) + '</p><p>Neu, geht mit der Freigabe live.</p></li>'; })
        .concat(VW.offeneEntwuerfe(form).map(function (o) { return '<li><p class="vw-geaendert-feld">Minispiel „' + esc(o.titel) + '“</p><p>Bleibt Entwurf, offen: ' + esc(o.felder.join(', ')) + '.</p></li>'; }));
    }
    function geaendertZeigen(e, l, p) {
      tafel.hidden = !e && !l;
      if (tafel.hidden) return;
      var liste = e ? aenderungen(form, l && l.felder, e.felder) : aenderungen(form, null, l.felder), n = liste.length;
      $('[data-geaendert-titel]', tafel).textContent = 'Geändert: ' + (n ? n + (n === 1 ? ' Angabe' : ' Angaben') : 'nichts');
      $('[data-geaendert-liste]', tafel).innerHTML = liste.map(function (x) {
        return '<li><p class="vw-geaendert-feld">' + esc(x.feld) + '</p><p class="vw-vorher-wert"><b>Vorher</b><span>' + x.paar[0] + '</span></p><p class="vw-nachher-wert"><b>Nachher</b><span>' + x.paar[1] + '</span></p></li>';
      }).concat(p ? spielZeilen(e, l) : []).join('');
      $('[data-geaendert-satz]', tafel).textContent = p ? 'Die Felder sind bis zur Entscheidung gesperrt. Hier machen Sie beide Schritte selbst.'
        : e ? 'Verglichen mit der Live-Fassung. Der Entwurf liegt in diesem Browser.' : 'Verglichen mit der Ausgangsfassung. Die Freigabe gilt in diesem Browser.';
    }

    /** Zeigt den Stand der Fassung an einer Stelle: Schritt mit Uhrzeit; dazu Knöpfe, gesperrte Felder, Marken der mitgeprüften Minispiele */
    function zeigen() {
      var e = entwurfVon(ORT), p = inPruefung(e), l = liveVon(ORT), schritt = p ? 'pruefung' : e ? 'entwurf' : 'live', stand = e || l;
      ablauf.setAttribute('data-stand', schritt);
      $$('[data-schritt]', ablauf).forEach(function (li) {
        var hier = li.getAttribute('data-schritt') === schritt;
        if (hier) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
        $('[data-schritt-zeit]', li).textContent = hier && stand ? uhr(stand.stand) : '';
      });
      $('[data-haupt-text]').textContent = p ? 'Freigeben' : 'Zur Prüfung geben';
      // In der Prüfung: Freigeben oder zurück zum Entwurf. Freigegeben: der Satz unter den Schritten sagt, was eine Änderung auslöst;
      // nach einer eigenen Freigabe steht dort „Freigabe zurücknehmen“ als Textlink (J2: nicht als dritter Knopf neben der Hauptaktion)
      speichern.hidden = $('[data-editor-zuruecksetzen]').hidden = p; zurueck.hidden = !p;
      standSatz.hidden = schritt !== 'live'; freigabeZurueck.hidden = !l || !!e;
      standText.textContent = l && !e ? 'Live seit ' + uhr(l.stand) + '. Ändern Sie ein Feld, dann geht sie als neuer Entwurf zur Prüfung.' : STAND_LIVE;
      gruppen.forEach(function (g) { g.disabled = p; });
      geaendertZeigen(e, l, p);
      if (p) (e.spiele || []).forEach(function (id) { var m = $('details[data-spiel="' + id + '"] summary .vw-zustand'); if (m) m.outerHTML = pille('pruefung'); });
    }
    function zurPruefung() {
      var spiele = fertigeEntwuerfe();
      if (VW.nichtsGeaendert()) { VW.nichtsGeaendertMelden(); return false; }
      if (!VW.entwurfSpeichern()) return false;
      var alle = lesen(ENTWURF);
      alle[ORT].zustand = 'pruefung'; alle[ORT].spiele = spiele;
      if (!schreiben(ENTWURF, alle)) { VW.meldung('Dieser Browser speichert nichts, darum bleibt die Fassung ein Entwurf.', 'fehler'); return false; }
      var imFeld = form.contains(document.activeElement);
      seit = Date.now(); tafel.open = true; zeigen();
      if (imFeld) $('summary', tafel).focus(); // abgeschickt mit der Eingabetaste: das Feld ist jetzt gesperrt
      VW.ansagen('In Prüfung. ' + $('[data-geaendert-titel]', tafel).textContent + '. Gruppen spielen weiter die Live-Fassung, bis jemand freigibt.');
      return false; // keine Meldung: der Schritt und die Liste „Geändert“ zeigen es
    }
    VW.aktionen.veroeffentlichen = function () {
      if (!inPruefung(entwurfVon(ORT))) return zurPruefung();
      if (Date.now() - seit < 500) return false; // Doppelklick auf „Zur Prüfung geben“ gibt nicht gleich frei
      gruppen.forEach(function (g) { g.disabled = false; });
      var text = veroeffentlichen.apply(null, arguments); tafel.open = false; zeigen();
      return text;
    };
    /** Aus der Prüfung („Zurück zum Entwurf“) oder nach der eigenen Freigabe („Freigabe zurücknehmen“): die Felder bleiben, wie sie
        sind, und gelten wieder als Entwurf. */
    function zurueckNehmen() {
      var war = inPruefung(entwurfVon(ORT)), l = lesen(LIVE), orte = l.orte || {};
      if (!war) { delete orte[ORT]; var reste = Object.keys(orte); schreiben(LIVE, reste.length ? Object.assign({}, orte[reste[reste.length - 1]], { orte: orte }) : {}); }
      VW.entwurfSpeichern(); // derselbe Weg wie „Entwurf speichern“, der Prüfvermerk fällt weg
      tafel.open = false; zeigen(); speichern.focus();
      if (war) VW.ansagen('Zurück im Entwurf. Die Felder sind wieder offen.');
      else VW.meldung('Freigabe zurückgenommen. Gruppen sehen wieder die Ausgangsfassung, Ihre Änderung liegt als Entwurf bereit.');
    }
    zurueck.addEventListener('click', zurueckNehmen);
    freigabeZurueck.addEventListener('click', zurueckNehmen);
    speichern.addEventListener('click', zeigen);
    $('[data-editor-zuruecksetzen]').addEventListener('click', zeigen);
    // Handy: eingeklappt, damit das erste Feld im ersten Bildschirm steht
    tafel.open = inPruefung(entwurfVon(ORT)) && !window.matchMedia('(max-width: 599px)').matches;
    zeigen();
  }

  /* ---------- Orte und Minispiele: Zustand je Ort und Minispiel aus demselben Speicher ---------- */
  function spielVerschieben(id, z, felder) {
    var link = $('.vw-zeile a[href$="#spiel-' + id + '"]'), zeile = link && link.closest('.vw-zeile'), ziel = $('[data-gruppe-zustand="' + z + '"] .vw-zeilen');
    if (!zeile || !ziel || zeile.getAttribute('data-filter-zustand') === z) return;
    zeile.setAttribute('data-filter-zustand', z); $('.vw-zustand', zeile).outerHTML = pille(z); ziel.appendChild(zeile);
    // Lese-Ampel und Fundstück nach den gespeicherten Feldern, nicht nach der Ausgangsfassung
    var A = window.klasseSachsenAmpel, f = function (n) { return (felder || {})['s-' + id + '-' + n] || ''; };
    var stufen = A ? [A.stufe(f('aufgabe'), 'spiel'), A.stufe(f('einfach'), 'einfach'), A.stufe(f('aufloesung'), 'spiel')] : [], st = stufen.indexOf('rot') >= 0 ? 'rot' : stufen.indexOf('gelb') >= 0 ? 'gelb' : 'gruen';
    if (A && f('einfach')) $('.vw-zeile-ampel', zeile).innerHTML = '<span class="vw-licht" data-stufe="' + st + '" aria-hidden="true"></span>' + A.STUFE[st];
    if (/^[a-z-]+$/.test(f('item'))) $('.vw-zeile-bild', zeile).innerHTML = '<img class="vw-zeile-item" src="bildbeitrag/items/' + f('item') + '.webp" alt="" width="56" height="56">';
  }
  function liste(orte) {
    $$('[data-ort]', orte).forEach(function (li) {
      var ort = li.getAttribute('data-ort'), e = entwurfVon(ort), l = liveVon(ort), p = inPruefung(e);
      ((l && l.live) || []).forEach(function (id) { spielVerschieben(id, 'live', l.felder); });
      if (p) (e.spiele || []).forEach(function (id) { spielVerschieben(id, 'pruefung', e.felder); });
      if (!e) return;
      $('.vw-daten .vw-zustand', li).insertAdjacentHTML('afterend', ' ' + pille(p ? 'pruefung' : 'entwurf', p ? 'In Prüfung' : 'Entwurf offen'));
      if (p) $('a.vw-knopf span', li).textContent = 'Prüfen';
    });
    var zeilen = $$('.vw-zeile[data-filter-zustand]');
    Object.keys(NAMEN).forEach(function (z) {
      var n = zeilen.filter(function (x) { return x.getAttribute('data-filter-zustand') === z; }).length;
      $('[data-filter-wert="zustand:' + z + '"]').textContent = NAMEN[z] + ' ' + n;
      $('[data-gruppe-zustand="' + z + '"] .vw-anzahl').textContent = n + (n === 1 ? ' Minispiel' : ' Minispiele');
      $('[data-gruppe-zustand="' + z + '"]').hidden = !n;
    });
  }

  var form = $('#ort-editor'), orte = $('[data-orte]');
  if (form && $('[data-ablauf]')) editor(form);
  if (orte) liste(orte);
})();

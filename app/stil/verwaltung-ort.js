/* klasseSachsen · Redaktion, Ort bearbeiten: Gerätevorschau neben den Feldern, Entwurf und veröffentlichter Stand je Ort.
   Baut auf verwaltung.js (window.klasseSachsenVw). Speichert in dieser Demo nur im Browser:
   „klassesachsen-redaktion“ = veröffentlicht: { ort, name, satz, einfach, antwort, warum, warumEinfach, zeit, stand } des zuletzt
   veröffentlichten Orts, dazu orte: { <ort>: { …, felder, live } } für alle Orte (liest spielwelt/spielstand.js für Karte, Burg,
   Station, Sammlung und Finale). „klassesachsen-redaktion-entwurf“ = { <ort>: { felder, stand } }, sieht nur der Editor. */
(function () {
  'use strict';
  var VW = window.klasseSachsenVw;
  var editor = VW && VW.$('[data-editor]');
  if (!editor) return;
  var $ = VW.$, $$ = VW.$$, esc = VW.esc;
  var form = $('#ort-editor'), ORT = form.getAttribute('data-ort');
  var LIVE = 'klassesachsen-redaktion', ENTWURF = 'klassesachsen-redaktion-entwurf';
  /* Den Stand der Fassung (Schritt mit Uhrzeit, Liste „Geändert“) zeigt allein verwaltung-pruefung.js */
  var pill = function (z, text) { return '<span class="vw-zustand" data-zustand="' + z + '">' + esc(text) + '</span>'; };

  /* ---------- Gerätevorschau ---------- */
  if (matchMedia('(max-width: 1099px)').matches) editor.setAttribute('data-ansicht', 'felder');
  var pOrt = $('[data-vorschau-panel="ort"]'), pSpiel = $('[data-vorschau-panel="spiel"]'), fassung = 'standard', spiel = null;
  var zweite = false; // Vorschau zeigt die zweite Frage, solange eines ihrer Felder (data-v „zweite…“) zuletzt angetippt war
  var wert = function (d, k) { var el = $('[data-v="' + k + '"]', d); return el ? el.value : ''; };
  var ortFuellen = function () {
    $$('[data-vorschau-text]', pOrt).forEach(function (el) {
      var k = fassung === 'einfach' && el.getAttribute('data-vorschau-einfach') ? el.getAttribute('data-vorschau-einfach') : el.getAttribute('data-vorschau-text');
      var f = document.getElementById(k); if (f) el.textContent = f.value;
    });
  };
  // Kopfzeile des Minispiels: Titel, Spielart, Station und Dauer wie in den Feldern; dazu der Satz zur gewählten Spielart
  var kopfFuellen = function (d) {
    $('[data-v-anzeige="titel"]', d).textContent = wert(d, 'titel');
    var z = $('[data-v-anzeige="zeile"]', d); z.textContent = [wert(d, 'format'), z.getAttribute('data-station'), wert(d, 'dauer') + ' Min.'].join(' · ');
    var f = $('[data-v="format"]', d); document.getElementById(f.id + '-hinweis').textContent = JSON.parse(f.getAttribute('data-hinweise'))[f.value] || '';
  };
  var spielFuellen = function () {
    if (!spiel) return;
    var setz = function (k, t) { $('[data-vorschau-spiel="' + k + '"]', pSpiel).textContent = t; };
    // Die Gruppe sieht den Namen im Spiel („Dilemma“ heißt dort „Gemeinsam entscheiden“), er steht im Satz über der Auswahl
    var f = $('[data-v="format"]', spiel), imSpiel = /„(.+?)“/.exec(JSON.parse(f.getAttribute('data-hinweise'))[f.value] || '');
    var z = zweite && $('[data-v="zweite"]', spiel); // die zweite Frage hat keine eigene Fassung in einfacher Sprache
    setz('format', z ? 'Zweite Frage' : imSpiel ? imSpiel[1] : f.value); setz('titel', wert(spiel, 'titel'));
    setz('aufgabe', z ? wert(spiel, 'zweite') : wert(spiel, fassung === 'einfach' ? 'einfach' : 'aufgabe'));
    setz('aufloesung', wert(spiel, z ? 'zweite-aufloesung' : 'aufloesung'));
    var loesung = $('[data-vorschau-spiel="loesung"]', pSpiel); loesung.textContent = wert(spiel, z ? 'zweite-loesung' : 'loesung'); loesung.hidden = !loesung.textContent;
    kopfFuellen(spiel);
    var s = $('[data-v="item"]', spiel), img = $('[data-vorschau-spiel="item-bild"]', pSpiel);
    if (s && s.value) { img.src = 'bildbeitrag/items/' + s.value + '.webp'; img.hidden = false; setz('item', 'Fundstück: ' + s.options[s.selectedIndex].text.replace(/\s*\(.*\)$/, '')); }
    else { img.hidden = true; setz('item', 'Noch kein Fundstück gewählt'); }
  };
  var ortZeigen = function () { spiel = null; pOrt.hidden = false; pSpiel.hidden = true; ortFuellen(); };
  var spielZeigen = function (d) { spiel = d; pOrt.hidden = true; pSpiel.hidden = false; spielFuellen(); };
  var mit = function (e) {
    var d = e.target.closest('[data-spiel]'), v = e.target.getAttribute && e.target.getAttribute('data-v');
    if (v) zweite = v.indexOf('zweite') === 0;
    if (d) { if (spiel !== d) spielZeigen(d); else spielFuellen(); }
    else if (e.target.closest('[data-vorschau-gruppe="ort"]')) { if (spiel) ortZeigen(); else ortFuellen(); }
  };
  editor.addEventListener('input', mit); editor.addEventListener('change', mit); editor.addEventListener('focusin', mit);
  $$('details[data-spiel]').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) { zweite = false; spielZeigen(d); } }); });
  $$('[data-fassung]').forEach(function (k) { k.addEventListener('vw-wahl', function () { fassung = k.getAttribute('data-fassung'); if (spiel) spielFuellen(); else ortFuellen(); }); });
  $$('[data-editor-ansicht]').forEach(function (k) { k.addEventListener('vw-wahl', function () { editor.setAttribute('data-ansicht', k.getAttribute('data-editor-ansicht')); }); });
  $$('[data-vorlesen]').forEach(function (k) {
    k.addEventListener('click', function () {
      if (!('speechSynthesis' in window)) { VW.meldung('Dieses Gerät hat keine Vorlese-Stimme.', 'fehler'); return; }
      var u = new SpeechSynthesisUtterance(document.getElementById(k.getAttribute('data-vorlesen')).value); u.lang = 'de-DE';
      speechSynthesis.cancel(); speechSynthesis.speak(u); VW.ansagen('Vorlese-Probe läuft');
    });
  });

  /* ---------- Stand je Ort: lesen, zeigen, speichern ---------- */
  var felder = $$('input[id]:not([type="file"]), textarea[id], select[id]', form);
  var lesen = function (schluessel) {
    var o = null;
    try { o = JSON.parse(window.localStorage.getItem(schluessel) || 'null'); } catch (fehler) { VW.ansagen('Gespeicherter Stand ist nicht lesbar, die Ausgangsfassung steht im Editor.'); }
    return o && typeof o === 'object' ? o : {};
  };
  var schreiben = function (schluessel, o) {
    try {
      if (Object.keys(o).length) window.localStorage.setItem(schluessel, JSON.stringify(o)); else window.localStorage.removeItem(schluessel);
      return true;
    } catch (fehler) { return false; }
  };
  var liveOrte = function () { var r = lesen(LIVE); return r.orte && typeof r.orte === 'object' ? r.orte : {}; };
  var alleWerte = function () { var w = {}; felder.forEach(function (f) { w[f.id] = f.value; }); return w; };
  var einsetzen = function (w) {
    felder.forEach(function (f) {
      if (typeof w[f.id] !== 'string' || w[f.id] === f.value) return;
      if (f.options && !Array.prototype.some.call(f.options, function (o) { return o.value === w[f.id]; })) return;
      VW.feldSetzen(f, w[f.id]);
    });
    $$('details[data-spiel]').forEach(kopfFuellen);
    if (spiel) spielFuellen(); else ortFuellen();
  };
  var ENTWURF_SPIELE = $$('details[data-entwurf]').map(function (d) { return d.getAttribute('data-spiel'); });
  var spielZustand = function (id, istLive) {
    var d = $('details[data-spiel="' + id + '"]');
    if (istLive) d.removeAttribute('data-entwurf'); else d.setAttribute('data-entwurf', '');
    $('summary .vw-zustand', d).outerHTML = istLive ? pill('live', 'Live') : pill('entwurf', 'Entwurf');
  };
  var standZeigen = function () {
    var l = liveOrte()[ORT];
    ENTWURF_SPIELE.forEach(function (id) { spielZustand(id, !!(l && Array.isArray(l.live) && l.live.indexOf(id) >= 0)); });
  };
  var ohneSpeicher = 'Dieser Browser speichert nichts, darum bleibt die vorige Fassung stehen.';

  /** Schreibt alle Felder als Entwurf in den Browser; false, wenn er nichts speichert. Sichtbar wird es im Schritt „Entwurf“. */
  VW.entwurfSpeichern = function () {
    var e = lesen(ENTWURF); e[ORT] = { felder: alleWerte(), stand: new Date().toISOString() };
    if (!schreiben(ENTWURF, e)) { VW.meldung(ohneSpeicher, 'fehler'); return false; }
    VW.meldungWeg(); standZeigen();
    return true;
  };
  $('[data-entwurf-speichern]').addEventListener('click', function () {
    // kein Entwurf, der gleich der Live-Fassung ist (VW.nichtsGeaendert aus verwaltung-pruefung.js)
    if (VW.nichtsGeaendert && VW.nichtsGeaendert()) { VW.nichtsGeaendertMelden(); return; }
    if (VW.entwurfSpeichern()) VW.ansagen('Entwurf gespeichert, heute ' + VW.jetzt() + '. Gruppen spielen weiter die Live-Fassung.');
  });

  VW.aktionen.veroeffentlichen = function () {
    var offen = VW.offeneEntwuerfe(form), orte = liveOrte(), v = function (id) { return document.getElementById(id).value.trim(); };
    var eintrag = { ort: ORT, name: v('ort-name'), satz: v('ort-satz'), einfach: v('ort-einfach'), antwort: v('ort-antwort'), warum: v('ort-warum'),
      warumEinfach: v('ort-warum-einfach'), zeit: Number(v('ort-zeit')), stand: new Date().toISOString() };
    orte[ORT] = Object.assign({}, eintrag, { felder: alleWerte(),
      live: ENTWURF_SPIELE.filter(function (id) { return !offen.some(function (o) { return o.spiel === id; }); }) });
    if (!schreiben(LIVE, Object.assign({}, eintrag, { orte: orte }))) { VW.meldung(ohneSpeicher, 'fehler'); return false; }
    var e = lesen(ENTWURF); delete e[ORT]; schreiben(ENTWURF, e);
    standZeigen();
    return form.getAttribute('data-erfolg') + offen.map(function (o) { return ' „' + o.titel + '“ bleibt Entwurf, offen: ' + o.felder.join(', ') + '.'; }).join('');
  };

  $('[data-editor-zuruecksetzen]').addEventListener('click', function () {
    var orte = liveOrte(), e = lesen(ENTWURF), reste;
    delete orte[ORT]; delete e[ORT]; reste = Object.keys(orte);
    schreiben(ENTWURF, e);
    schreiben(LIVE, reste.length ? Object.assign({}, orte[reste[reste.length - 1]], { orte: orte }) : {});
    var anfang = {};
    felder.forEach(function (f) { anfang[f.id] = f.options ? (($$('option', f).filter(function (o) { return o.defaultSelected; })[0] || f.options[0]).value) : f.defaultValue; });
    einsetzen(anfang); standZeigen();
    VW.meldung('Ausgangsfassung geladen: ' + form.getAttribute('data-ort-name') + '. Karte, Sammlung und Finale zeigen sie wieder.');
  });

  var gespeichert = lesen(ENTWURF)[ORT] || liveOrte()[ORT];
  if (gespeichert && gespeichert.felder) einsetzen(gespeichert.felder);
  standZeigen();

  // Sprungziel aus der Adresse (#spiel-…, Feld): erst nach dem Einsetzen der Werte, damit die Vorschau stimmt
  var ziel = location.hash && document.getElementById(location.hash.slice(1));
  if (ziel && ziel.tagName === 'DETAILS') { ziel.open = true; if (ziel.hasAttribute('data-spiel')) spielZeigen(ziel); setTimeout(function () { ziel.scrollIntoView({ block: 'start' }); }, 0); }
  else if (ziel) { var zu = ziel.closest('details'); if (zu) zu.open = true; setTimeout(function () { ziel.scrollIntoView({ block: 'center' }); ziel.focus(); }, 0); }
})();

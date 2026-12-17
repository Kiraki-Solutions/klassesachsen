/* klasseSachsen · Station: lädt das Minispiel (spiele/<modul>.js, start(el, daten)), hört auf „minispiel-fertig“ mit {item},
   legt das Fundstück in den Spielstand und zeigt die Belohnung. ?von=zuhause schaltet den Modus „von zuhause“. */
(function () {
  'use strict';
  var wirt = document.querySelector('[data-minispiel]');
  if (!wirt) return;
  var flaeche = wirt.querySelector('[data-spiel-flaeche]');
  var meldung = wirt.querySelector('[data-spiel-meldung]');
  var belohnung = document.querySelector('[data-belohnung]');
  var stand = window.klasseSachsenSpielstand;
  var modul = wirt.getAttribute('data-minispiel');
  var params = new URLSearchParams(window.location.search);
  var von = params.get('von');
  /* Ersatzvariante ohne Ort: Schulklasse im Klassenzimmer, Familie von zuhause (Grobkonzept 2.1); sonst vor Ort mit Ortsbestätigung */
  var ersatz = von === 'zuhause' || von === 'klassenzimmer' ? von : '';
  var ort = document.body.getAttribute('data-ort');
  var ortcode = document.body.getAttribute('data-ortcode') || '';
  var daten = {};
  try { daten = JSON.parse(wirt.getAttribute('data-daten') || '{}'); } catch (fehler) { daten = {}; }
  daten.von = ersatz ? 'zuhause' : 'vor-ort';
  daten.ersatz = ersatz || null;
  daten.thema = document.documentElement.getAttribute('data-thema') || 'start';
  var modus = document.querySelector('[data-modus-text]');
  var ordnen = function (w) { return String(w || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^([A-Z]+)(\d+)$/, '$1-$2'); };

  if (ersatz) {
    var text = ersatz === 'zuhause' ? 'Ihr spielt von zuhause' : 'Ihr spielt im Klassenzimmer';
    if (modus) modus.textContent = text;
    document.querySelectorAll('[data-modus]').forEach(function (m) { m.setAttribute('data-von', ersatz); });
    var bild = document.querySelector('[data-ersatz-bild]');
    if (bild) { bild.hidden = false; var t = bild.querySelector('[data-ersatz-titel]'); if (t) t.textContent = text; }
  }
  /* Ersatz-Link in der Ortsprüfung nach der Gruppe (Familie: von zuhause) */
  var g = stand && stand.gruppe();
  if (g && g.art === 'familie') {
    document.querySelectorAll('[data-ersatz]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-ersatz') + '?von=zuhause');
      var tx = a.querySelector('[data-ersatz-text]'); if (tx) tx.textContent = 'Von zuhause';
    });
  }
  /* QR-Code am Schild öffnet die Station mit ?ortcode=…: bestätigt den Ort ohne Tippen */
  if (!ersatz && stand && ordnen(params.get('ortcode')) === ortcode) stand.ortBestaetigen(ort);
  var bestaetigt = !!ersatz || !stand || !ortcode || stand.ortBestaetigt(ort);

  function fehler() {
    flaeche.textContent = '';
    meldung.textContent = 'Das Minispiel lädt gerade nicht.';
    if (wirt.querySelector('[data-neu-laden]')) return;
    var knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'neben';
    knopf.setAttribute('data-neu-laden', '');
    knopf.textContent = 'Noch mal laden';
    knopf.addEventListener('click', function () { window.location.reload(); });
    wirt.appendChild(knopf);
  }

  wirt.addEventListener('minispiel-fertig', function (e) {
    var item = (e.detail && e.detail.item) || {};
    if (stand) stand.itemHinzu(item, { ort: daten.ort, station: daten.station });
    if (!belohnung) return;
    var name = belohnung.querySelector('[data-belohnung-name]');
    var text = belohnung.querySelector('[data-belohnung-text]');
    if (item.name && name) name.textContent = item.name;
    var saetze = Array.isArray(item.saetze) ? item.saetze.join(' ') : item.text;
    if (saetze && text) text.textContent = saetze;
    belohnung.hidden = false;
    document.querySelectorAll('[data-hauptaktion]').forEach(function (el) { el.removeAttribute('data-hauptaktion'); });
    var haupt = belohnung.querySelector('.haupt');
    if (haupt) haupt.setAttribute('data-hauptaktion', '');
    belohnung.scrollIntoView({ block: 'nearest' });
    belohnung.focus({ preventScroll: true });
  });

  function hauptaktionZeigen() {
    if (window.innerWidth >= 768 || window.innerHeight > 700) return;
    var main = document.querySelector('.sw-station-main');
    var seite = flaeche.querySelector('.ms-seite');
    var leiste = document.querySelector('.spielnav');
    if (!main || !seite) return;
    var unten = leiste ? leiste.getBoundingClientRect().top : window.innerHeight;
    var ueber = seite.getBoundingClientRect().bottom - (unten - 8);
    if (ueber > 0) main.scrollTop += ueber;
  }
  function spielStarten() {
  import('../spiele/' + modul + '.js').then(function (m) {
    if (!m || typeof m.start !== 'function') { fehler(); return; }
    meldung.textContent = '';
    m.start(flaeche, daten);
    /* Kleine, flache Handys (320 × 640): das Spiel ist höher als der Bildschirm und rollt; damit die Hauptaktion im ersten
       Bildschirm steht, rollt die Station einmal so weit, dass das Ende der Aufgabenkarte über der Leiste steht */
    window.requestAnimationFrame(function () { window.setTimeout(hauptaktionZeigen, 60); });
  }).catch(function (grund) {
    if (window.console) window.console.warn('Minispiel', modul, grund);
    fehler();
  });
  }

  /* Ortsbestätigung: vor Ort startet das Spiel erst nach dem Code oder QR-Code vom Schild */
  var pruefung = document.querySelector('[data-ortpruefung]');
  /* Schon gespielte Station (Beispielstand): Hinweis statt Ortsprüfung, das Spiel lässt sich wiederholen */
  var schonGespielt = !!(stand && stand.stationGespielt(ort, document.body.getAttribute('data-station')));
  if (bestaetigt || !pruefung) {
    if (!ersatz && modus) modus.textContent = schonGespielt ? 'Schon gespielt' : 'Ort bestätigt';
    if (schonGespielt) document.querySelectorAll('[data-modus]').forEach(function (m) { m.setAttribute('data-gespielt', ''); });
    spielStarten();
    return;
  }
  wirt.hidden = true;
  pruefung.hidden = false;
  document.body.setAttribute('data-ort-offen', '');
  if (modus) modus.textContent = 'Ort noch nicht bestätigt';
  document.querySelectorAll('[data-modus]').forEach(function (m) { m.setAttribute('data-von', 'offen'); });
  var form = pruefung.querySelector('[data-ortpruefung-form]');
  var feld = form.querySelector('input');
  /* eigener Name: ein zweites „var meldung“ überschrieb die Spielmeldung, „Das Minispiel startet gleich.“ blieb stehen */
  var codeMeldung = form.querySelector('.sw-code-meldung');
  feld.setAttribute('placeholder', ortcode.replace(/[A-Z]/g, 'X').replace(/\d/g, '0'));
  feld.addEventListener('input', function () { feld.removeAttribute('aria-invalid'); codeMeldung.textContent = ''; codeMeldung.removeAttribute('data-art'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wert = ordnen(feld.value);
    if (wert && wert === ortcode) {
      stand.ortBestaetigen(ort);
      codeMeldung.setAttribute('data-art', 'gut');
      codeMeldung.textContent = 'Ort bestätigt. Das Spiel startet.';
      pruefung.hidden = true;
      document.body.removeAttribute('data-ort-offen');
      wirt.hidden = false;
      if (modus) modus.textContent = 'Ort bestätigt';
      document.querySelectorAll('[data-modus]').forEach(function (m) { m.removeAttribute('data-von'); });
      spielStarten();
      wirt.focus && wirt.setAttribute('tabindex', '-1');
      wirt.focus({ preventScroll: false });
      return;
    }
    codeMeldung.setAttribute('data-art', 'fehler');
    feld.setAttribute('aria-invalid', 'true');
    codeMeldung.textContent = wert ? 'Dieser Code passt nicht. Schaut noch mal auf das Schild am Eingang.' : 'Tippt den Code vom Schild ein.';
    feld.focus();
  });
  window.requestAnimationFrame(function () { feld.focus({ preventScroll: true }); });
})();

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
  /* Ersatzvariante ohne Ort: Schulklasse im Klassenzimmer, Familie von zuhause; sonst vor Ort mit Ortsbestätigung */
  var ersatz = von === 'zuhause' || von === 'klassenzimmer' ? von : '';
  var ort = document.body.getAttribute('data-ort');
  var ortcode = document.body.getAttribute('data-ortcode') || '';
  var daten = {};
  try { daten = JSON.parse(wirt.getAttribute('data-daten') || '{}'); } catch (fehler) { daten = {}; }
  daten.von = ersatz ? 'zuhause' : 'vor-ort';
  daten.ersatz = ersatz || null;
  daten.thema = document.documentElement.getAttribute('data-thema') || 'start';
  /* vor dem Spiel noch offen? Nur dann schließt diese Station den Ort ab (weiterZiel) */
  var warOffen = !(stand && stand.stationGespielt(ort, document.body.getAttribute('data-station')));
  var ortFertig = false; // diese Station war die letzte offene des Orts: nach dem Fundstück klingt „fertig“
  daten.weiter = weiterZiel();
  var modus = document.querySelector('[data-modus-text]');
  /* Ladeschicht: unscharfe erste Ansicht und Hinweis liegen ab dem
     ersten Bild über der Bühne; weg, sobald das Spiel gebaut und seine Szenenbilder (im Kopf vorgeladen) da sind, höchstens nach 10 s */
  var laden = document.querySelector('[data-station-laden]');
  var bilderDa = Promise.all(Array.prototype.map.call(document.querySelectorAll('link[rel="preload"][as="image"]'), function (l) {
    if (l.media && !window.matchMedia(l.media).matches) return null;
    var bild = new Image();
    bild.src = l.href;
    return bild.decode ? bild.decode().catch(function () {}) : null;
  }));
  function ladenFertig() {
    if (!laden || laden.hasAttribute('data-fertig')) return;
    var schicht = laden;
    var weg = function () { if (schicht.parentNode) schicht.parentNode.removeChild(schicht); };
    schicht.setAttribute('data-fertig', '');
    schicht.addEventListener('transitionend', weg);
    window.setTimeout(weg, 400);
  }
  function ladenNachSpiel() {
    var spaetestens = new Promise(function (fertig) { window.setTimeout(fertig, 10000); });
    Promise.race([bilderDa, spaetestens]).then(function () {
      window.requestAnimationFrame(function () { window.requestAnimationFrame(ladenFertig); });
    });
  }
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
  if (!ersatz && stand && ordnen(params.get('ortcode') || params.get('code')) === ortcode) stand.ortBestaetigen(ort);
  var bestaetigt = !!ersatz || !stand || !ortcode || stand.ortBestaetigt(ort);

  /* Nach dem Fundstück
     führt die Hauptaktion zur nächsten offenen Station des Orts, nach der letzten zum Abschluss des Orts. Reihenfolge und Namen
     wie _quelle/spielwelt/daten.mjs STATIONEN (nr); seite: eigene Stationsseite im Demonstrator, sonst die Ortsansicht. */
  function weiterZiel() {
    var FOLGE = {
      albrechtsburg: { name: 'Albrechtsburg', ende: 'karte.html?ort=albrechtsburg', st: [
        ['schlosshof', 'Schlosshof', 'station-schlosshof.html'], ['grubenschacht', 'Grubenschacht', 'station.html'],
        ['wappensaal', 'Wappensaal', 'station-wappensaal.html'], ['wendelstein', 'Großer Wendelstein', 'station-wendelstein.html'], ['porzellan', 'Porzellan', 'station-porzellan.html']] },
      stolpen: { name: 'Burg Stolpen', ende: 'karte.html?ort=stolpen', st: [
        ['burgbrunnen', 'Burgbrunnen', 'station-burgbrunnen.html'], ['coselturm', 'Coselturm', 'station-coselturm.html'], ['bischofsburg', 'Bischofsburg', 'station-bischofsburg.html']] },
      pillnitz: { name: 'Pillnitz', ende: 'karte.html?ort=pillnitz', st: [
        ['kamelie', 'Kamelie', 'station-kamelie.html'], ['wasserpalais', 'Wasserpalais', 'station-wasserpalais.html'], ['spielplatz', 'Platz im Schlosspark', 'station-spielplatz.html']] }
    };
    var o = FOLGE[ort];
    var hier = document.body.getAttribute('data-station');
    if (!o) return null;
    /* Zurück auf Karte oder Burg sagt Hasel, wofür das neue Fundstück im Bild steht (?fund=, karte-auswahl.js fundZeigen) */
    var fund = '&fund=' + hier;
    var i = -1;
    o.st.forEach(function (x, n) { if (x[0] === hier) i = n; });
    var offen = function (x) { return x[0] !== hier && !(stand && stand.stationGespielt(ort, x[0])); };
    /* nur die folgenden Stationen: Weiter führt nie zurück; Übersprungene zeigt die Ortsansicht */
    var reihe = o.st.slice(i + 1);
    /* zuerst die nächste offene Station; sind alle folgenden gespielt, trotzdem die nächste der Reihe (wieder spielbar), damit jede
       Station über Weiter erreichbar bleibt (Stolpen und Pillnitz haben keine eigene Ortsliste) */
    var naechste = reihe.filter(offen)[0] || reihe[0];
    var zusatz = ersatz ? '?von=' + ersatz : '';
    /* Albrechtsburg ist die finale Quest: mit ihrer letzten offenen Station geht es zum Bildbeitrag, egal welche es war (20.12.2026:
       nach dem Grubenschacht führte Weiter zum schon gespielten Wappensaal); ebenso am Ende der Reihe, wenn alles gespielt ist */
    var nochOffen = o.st.filter(offen);
    ortFertig = warOffen && !nochOffen.length;
    /* Ort geschafft: „Bild bauen“ nur, wenn sich mit diesem Fundstück alle 6 Felder füllen lassen; sonst weiter zu dem Ort, der die
       fehlenden Fundstücke bringt (finale.js wege, 22.12.2026: Albrechtsburg zuerst gespielt führte in ein Bild, das nie fertig wird) */
    if (!nochOffen.length && (warOffen || !naechste)) {
      var wege = window.klasseSachsenFinale ? window.klasseSachsenFinale.wege(ort + '/' + hier) : [];
      if (ort === 'albrechtsburg') {
        return wege.length ? { text: 'Burg geschafft: weiter nach ' + wege[0].name, href: 'karte.html?nach=albrechtsburg' } : { text: 'Burg geschafft: Bild bauen', href: 'collage.html' };
      }
      return warOffen && !wege.length ? { text: o.name + ' geschafft: Bild bauen', href: 'collage.html' } : { text: o.name + ' geschafft: zur Karte', href: o.ende + fund };
    }
    /* Ende der Reihe, aber vorher übersprungene Stationen: nicht „geschafft“ sagen; die Ortsansicht zeigt, was fehlt */
    if (!naechste && nochOffen.length) {
      return { text: (ort === 'albrechtsburg' ? 'Zur Burg: noch ' : 'Zur Karte: noch ') + (nochOffen.length === 1 ? '1 Station' : nochOffen.length + ' Stationen'),
        href: ort === 'albrechtsburg' ? 'albrechtsburg.html?station=' + nochOffen[0][0] + fund : o.ende + fund };
    }
    var nr = o.st.indexOf(naechste) + 1;
    var text = 'Weiter zu Station\u00a0' + nr + ': ' + naechste[1];
    if (naechste[2]) return { text: text, href: naechste[2] + zusatz };
    /* Station ohne Spielseite im Demonstrator: ihr Minispiel läuft im Produkt, die Ortsansicht zeigt sie */
    return { text: text, href: ort === 'albrechtsburg' ? 'albrechtsburg.html?station=' + naechste[0] + fund : o.ende + fund,
      hinweis: 'Das Spiel dieser Station kommt im fertigen Produkt.' };
  }

  function fehler() {
    ladenFertig();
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

  /* Neue Ausrüstung der Figur im Fundstück nennen (20.12.2026): Teile, die mit diesem Fundstück frei wurden (figur.js), mit ihrem Bild */
  function ausruestungNennen(vorher, kasten) {
    var F = window.klasseSachsenFigur;
    if (!F || !vorher || !kasten) return;
    var neu = F.freieTeile().filter(function (t) { return !vorher.some(function (v) { return v.id === t.id; }); });
    var alt = kasten.querySelector('.sw-neuteil');
    if (alt) alt.remove();
    if (!neu.length) return;
    var zeile = document.createElement('p');
    zeile.className = 'sw-neuteil';
    var muster = document.querySelector('[data-teil="' + neu[0].id + '"] img');
    if (muster) {
      var bildTeil = document.createElement('img');
      bildTeil.src = muster.getAttribute('src'); bildTeil.alt = '';
      zeile.appendChild(bildTeil);
    }
    var satz = document.createElement('span'), name = document.createElement('b');
    satz.appendChild(document.createTextNode('Neu für eure Figur: '));
    name.textContent = neu.map(function (t) { return t.name; }).join(', ');
    satz.appendChild(name);
    zeile.appendChild(satz);
    kasten.appendChild(zeile);
  }

  wirt.addEventListener('minispiel-fertig', function (e) {
    var item = (e.detail && e.detail.item) || {};
    if (ortFertig && window.klasseSachsenKlang) window.setTimeout(function () { window.klasseSachsenKlang.ton('fertig'); }, 1000); // erst landet das Fundstück
    ortFertig = false;
    var teileVorher = window.klasseSachsenFigur ? window.klasseSachsenFigur.freieTeile() : null;
    if (stand) stand.itemHinzu(item, { ort: daten.ort, station: daten.station });
    ausruestungNennen(teileVorher, flaeche.querySelector('.ms-item'));
    if (!belohnung) return;
    /* Bühne: zeigt das Spiel selbst das Fundstück mit dem Weiter-Knopf, bleibt die Belohnung der Station zu
       (sonst lägen zwei Fundstück-Karten übereinander) */
    if (flaeche.querySelector('a.ms-haupt, .ms-haupt[href]')) return;
    var name = belohnung.querySelector('[data-belohnung-name]');
    var text = belohnung.querySelector('[data-belohnung-text]');
    if (item.name && name) name.textContent = item.name;
    var saetze = Array.isArray(item.saetze) ? item.saetze.join(' ') : item.text;
    if (saetze && text) text.textContent = saetze;
    if (text) {
      var kasten = belohnung.querySelector('[data-belohnung-teil]') || text.insertAdjacentElement('afterend', document.createElement('div'));
      kasten.setAttribute('data-belohnung-teil', '');
      ausruestungNennen(teileVorher, kasten);
    }
    belohnung.hidden = false;
    document.querySelectorAll('[data-hauptaktion]').forEach(function (el) { el.removeAttribute('data-hauptaktion'); });
    var haupt = belohnung.querySelector('.haupt');
    if (haupt) {
      haupt.setAttribute('data-hauptaktion', '');
      /* derselbe Weiter-Schritt wie im Spiel (B4); Ziel nach dem Eintrag neu bestimmt */
      var w = weiterZiel();
      if (w) {
        haupt.setAttribute('href', w.href);
        var ziel = haupt.lastChild;
        if (ziel && ziel.nodeType === 3) ziel.textContent = ' ' + w.text; else haupt.appendChild(document.createTextNode(' ' + w.text));
      }
    }
    belohnung.scrollIntoView({ block: 'nearest' });
    belohnung.focus({ preventScroll: true });
  });

  function hauptaktionZeigen() {
    /* ab 768 px und Handy quer (stil/quer.css) steht alles im Bild, nichts rollt */
    if (window.innerWidth >= 768 || window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches) return;
    var main = document.querySelector('.sw-station-main');
    var seite = flaeche.querySelector('.ms-seite');
    var leiste = document.querySelector('.spielnav');
    if (leiste && !leiste.offsetParent) leiste = null; // Spielbühne: die Spielnavigation steht im Menü
    if (!main || !seite) return;
    var unten = leiste ? leiste.getBoundingClientRect().top : window.innerHeight;
    var ueber = seite.getBoundingClientRect().bottom - (unten - 8);
    /* nie weiter als bis unter den Spielkopf: das Spielfeld bleibt ganz im Bild */
    var kopf = flaeche.querySelector('.ms-kopf');
    if (kopf) ueber = Math.min(ueber, kopf.getBoundingClientRect().bottom - main.getBoundingClientRect().top - 4);
    /* Flache Handys (320 × 640): die Hauptaktion (Steine, Knöpfe) geht vor, das Spielfeld darf oben etwas hinausrollen */
    if (window.innerHeight <= 700) {
      var teile = seite.querySelectorAll('.ms-leiste > :not(.ms-quelle):not([hidden])');
      if (teile.length) ueber = Math.max(ueber, teile[teile.length - 1].getBoundingClientRect().bottom - (unten - 8));
    }
    if (ueber > 0) main.scrollTop += ueber;
  }
  /* Spielbühne: Menü mit Kopfleiste, Spielnavigation, Ortsbild, Tipp und Pause. Escape und Klick daneben
     schließen es; Tipp und Pause lösen die Knöpfe des Spiels aus (die stehen über der Welt nicht mehr). */
  var menue = document.querySelector('[data-sw-menue]');
  if (menue) {
    var menueZu = function (fokus) {
      if (!menue.open) return;
      menue.removeAttribute('open');
      if (fokus) menue.querySelector('summary').focus();
    };
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !menue.open) return;
      /* offene Unter-Menüs (Redaktion) schließt rahmen.js zuerst */
      if (menue.querySelector('details.menue[open]')) return;
      e.preventDefault();
      menueZu(true);
    });
    document.addEventListener('click', function (e) { if (!menue.contains(e.target)) menueZu(false); });
    var spielKnopf = function (sel) { return flaeche.querySelector(sel); };
    var proxy = function (attr, sel) {
      var b = menue.querySelector('[' + attr + ']');
      if (!b) return;
      b.addEventListener('click', function () {
        var ziel = spielKnopf(sel);
        menueZu(false);
        if (ziel) ziel.click();
      });
      return b;
    };
    var tippP = proxy('data-menue-tipp', '.ms-kopf [aria-label="Tipp anzeigen"]');
    var pauseP = proxy('data-menue-pause', '.ms-pause-knopf');
    menue.addEventListener('toggle', function () {
      if (!menue.open) return;
      var z = flaeche.querySelector('.ms');
      var fertig = z && (z.getAttribute('data-zustand') === 'geschafft' || z.getAttribute('data-zustand') === 'aufloesung');
      if (tippP) tippP.hidden = !spielKnopf('.ms-kopf [aria-label="Tipp anzeigen"]') || fertig;
      if (pauseP) pauseP.hidden = !spielKnopf('.ms-pause-knopf') || (z && z.getAttribute('data-zustand') === 'geschafft');
    });
  }

  function spielStarten() {
  import('../spiele/' + modul + '.js').then(function (m) {
    if (!m || typeof m.start !== 'function') { fehler(); return; }
    meldung.textContent = '';
    m.start(flaeche, daten);
    ladenNachSpiel();
    /* Kleine, flache Handys (320 × 640): das Spiel ist höher als der Bildschirm und rollt; damit die Hauptaktion im ersten
       Bildschirm steht, rollt die Station einmal so weit, dass das Ende der Aufgabenkarte über der Leiste steht */
    window.requestAnimationFrame(function () { window.setTimeout(hauptaktionZeigen, 60); window.setTimeout(hauptaktionZeigen, 450); });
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
  ladenFertig();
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
    var OP = window.klasseSachsenOrtpruefung;
    var einord = OP ? OP.einordnen(form, feld.value) : null;
    var wert = einord ? (einord.art === 'eigen' ? einord.code : '') : ordnen(feld.value);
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
    codeMeldung.textContent = einord ? OP.meldung(einord, form) : (wert ? 'Dieser Code passt nicht. Schaut noch mal auf das Schild am Eingang.' : 'Tippt den Code vom Schild ein.');
    feld.focus();
  });
  window.requestAnimationFrame(function () { feld.focus({ preventScroll: true }); });
})();

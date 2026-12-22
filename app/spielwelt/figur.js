/* klasseSachsen · Spielfigur der Gruppe und Fortschritt über alle Quests (A04, A15).
   Eine Figur überall (Los-Tafel, Karte, Burg, Sammlung): Fell und gewählte Teile aus localStorage „klassesachsen-figur“
   = { v: 3, fell: 'flink'|'hasel'|'schiefer'|'kohle', wahl: { '<platz>': '<teil>' | '' } } ('' = abgelegt; ohne Eintrag
   trägt die Figur das höchste freie Teil des Platzes). Je Platz 3 Teile, Stufe 1/2/3 frei ab SCHWELLEN Fundstücken des Felds;
   Quest-Abzeichen je Ort Bronze/Silber/Gold nach Stationen. Fundstücke aus window.klasseSachsenItems (Sammlung) oder dem Spielstand.
   Nur auf diesem Gerät, keine Personendaten. Markup und Regeln: _quelle/spielwelt/figur.mjs. */
(function () {
  'use strict';
  var SCHLUESSEL = 'klassesachsen-figur';
  var NAMEN = { flink: 'Flink', hasel: 'Zimt', schiefer: 'Schiefer', kohle: 'Kohle' };
  var SCHWELLEN = [1, 2, 3];
  var MEDAILLEN = ['Bronze', 'Silber', 'Gold'];
  var MEDAILLE_ID = ['bronze', 'silber', 'gold'];
  var PLAETZE = [
    { id: 'kopf', feld: 'macht', feldName: 'Macht', teile: [['pagenkappe', 'Pagen\u00ADkappe'], ['kurhut', 'Kurhut'], ['krone', 'Krone']] },
    { id: 'hand-links', feld: 'raum', feldName: 'Raum', teile: [['wanderstab', 'Wander\u00ADstab'], ['fahne', 'Landes\u00ADfahne'], ['kartenstab', 'Karten\u00ADstab']] },
    { id: 'hals', feld: 'begegnung', feldName: 'Begegnung', teile: [['seidentuch', 'Seiden\u00ADtuch'], ['halskrause', 'Hals\u00ADkrause'], ['hermelinkragen', 'Hermelin\u00ADkragen']] },
    { id: 'brust', feld: 'glaube', feldName: 'Glaube', teile: [['pilgerabzeichen', 'Pilger\u00ADabzeichen'], ['lutherrose', 'Luther\u00ADrose'], ['brustkreuz', 'Bischofs\u00ADkreuz']] },
    { id: 'ruecken', feld: 'kultur', feldName: 'Kultur', teile: [['laute', 'Laute'], ['harfe', 'Harfe'], ['waldhorn', 'Waldhorn']] },
    { id: 'hand-rechts', feld: 'innovation', feldName: 'Innovation', teile: [['laterne', 'Laterne'], ['grubenlampe', 'Gruben\u00ADlampe'], ['porzellankanne', 'Porzellan\u00ADkanne']] },
  ];
  function platzVon(id) { return PLAETZE.filter(function (p) { return p.id === id; })[0]; }
  function teilName(id) {
    var n = '';
    PLAETZE.forEach(function (p) { p.teile.forEach(function (x) { if (x[0] === id) n = x[1]; }); });
    return n;
  }

  function lesen() {
    try {
      var w = JSON.parse(window.localStorage.getItem(SCHLUESSEL) || 'null');
      if (w && NAMEN[w.fell]) return { v: 3, fell: w.fell, wahl: w.v === 3 && w.wahl && typeof w.wahl === 'object' ? w.wahl : {} };
    } catch (f) { /* Browser ohne Speicher: Grundwerte */ }
    return { v: 3, fell: 'flink', wahl: {} };
  }
  function schreiben(w) {
    try { window.localStorage.setItem(SCHLUESSEL, JSON.stringify(w)); } catch (f) { return false; }
    document.dispatchEvent(new CustomEvent('figur-geaendert', { detail: w }));
    return true;
  }

  /* Fundstücke der Gruppe: [{ id, feld, ort }] */
  function fundstuecke() {
    var I = window.klasseSachsenItems, S = window.klasseSachsenSpielstand;
    if (I) {
      return I.gesammelt().map(function (e) { var it = I.item(e.id); return it ? { id: it.id, feld: it.feld, ort: it.ort } : null; })
        .filter(Boolean);
    }
    if (S) return S.items().map(function (e) { return { id: e.id, feld: String(e.feld || '').toLowerCase(), ort: e.ort }; });
    return [];
  }
  /* frei: Ids freier Teile; an: je Platz das gewählte (oder höchste freie) Teil */
  function stand(w) {
    var jeFeld = {}, liste = fundstuecke(), frei = [], an = {};
    liste.forEach(function (e) { jeFeld[e.feld] = (jeFeld[e.feld] || 0) + 1; });
    PLAETZE.forEach(function (p) {
      var n = jeFeld[p.feld] || 0, hoechstes = '';
      p.teile.forEach(function (x, k) { if (n >= SCHWELLEN[k]) { frei.push(x[0]); hoechstes = x[0]; } });
      var gewaehlt = w && Object.prototype.hasOwnProperty.call(w.wahl, p.id) ? w.wahl[p.id] : null;
      an[p.id] = gewaehlt === '' ? '' : gewaehlt && frei.indexOf(gewaehlt) >= 0 ? gewaehlt : hoechstes;
    });
    return { liste: liste, jeFeld: jeFeld, frei: frei, an: an };
  }

  /* Alle Figuren der Seite zeichnen: data-figur-folgt übernimmt Fell und Teile */
  function figurenZeichnen(w, st) {
    document.querySelectorAll('[data-figur-folgt]').forEach(function (f) {
      f.setAttribute('data-fell', w.fell);
      f.querySelectorAll('[data-teil]').forEach(function (t) {
        t.setAttribute('data-an', st.an[t.getAttribute('data-platz')] === t.getAttribute('data-teil') ? 'ja' : 'nein');
      });
    });
    document.querySelectorAll('[data-figur]:not([data-figur-folgt])').forEach(function (f) {
      f.querySelectorAll('[data-teil]').forEach(function (t) {
        t.setAttribute('data-an', st.an[t.getAttribute('data-platz')] === t.getAttribute('data-teil') ? 'ja' : 'nein');
      });
    });
  }

  /* Kreis: Auswahl setzen, sichtbar mittig schieben, Pfeilknöpfe springen weiter, am Ende wieder an den Anfang */
  function kreisEinrichten(kreis, aenderung) {
    var radios = Array.prototype.slice.call(kreis.querySelectorAll('[data-figur-fell]'));
    var band = kreis.querySelector('.fg-band');
    var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.getAttribute('data-einst-bewegung') === 'ruhig';
    function zeigen(r) {
      var karte = r.closest('.fg-karte');
      var b = band.getBoundingClientRect(), k = karte.getBoundingClientRect();
      band.scrollTo({ left: band.scrollLeft + (k.left - b.left) - (b.width - k.width) / 2, behavior: ruhig ? 'auto' : 'smooth' });
    }
    function setzen(fell, still) {
      radios.forEach(function (r) { r.checked = r.value === fell; });
      var r = radios.filter(function (x) { return x.checked; })[0];
      if (r) zeigen(r);
      if (!still) aenderung(fell);
    }
    radios.forEach(function (r) {
      r.addEventListener('change', function () { if (r.checked) { zeigen(r); aenderung(r.value); } });
    });
    kreis.querySelectorAll('[data-figur-schritt]').forEach(function (k) {
      k.addEventListener('click', function () {
        var i = radios.findIndex(function (r) { return r.checked; });
        var n = (i + Number(k.getAttribute('data-figur-schritt')) + radios.length) % radios.length;
        setzen(radios[n].value);
        radios[n].focus({ preventScroll: true });
      });
    });
    return setzen;
  }

  /* Satz zur Figur: in der Bühne und in der mitlaufenden Zeile am Handy (data-figur-satz-mit, nur sichtbar, nicht doppelt vorgelesen) */
  function satzSetzen(wurzel, text) {
    wurzel.querySelectorAll('[data-figur-satz], [data-figur-satz-mit]').forEach(function (p) { p.textContent = text; });
  }

  /* Sammlung: Ausrüstung je Platz, Rang, Zähler, Abzeichen */
  function anpassenZeichnen(wurzel, w, st) {
    var raenge = JSON.parse(wurzel.getAttribute('data-raenge') || '[]');
    var q = function (s) { return wurzel.querySelector(s); };
    wurzel.querySelectorAll('[data-figur-teil]').forEach(function (k) {
      var id = k.getAttribute('data-figur-teil'), p = platzVon(k.getAttribute('data-figur-platz'));
      var stufe = Number(k.getAttribute('data-stufe')) - 1;
      var n = st.jeFeld[p.feld] || 0, frei = n >= SCHWELLEN[stufe], an = st.an[p.id] === id, rest = Math.max(0, SCHWELLEN[stufe] - n);
      k.setAttribute('data-frei', frei ? 'ja' : 'nein');
      k.setAttribute('aria-pressed', an ? 'true' : 'false');
      if (frei) k.removeAttribute('aria-disabled'); else k.setAttribute('aria-disabled', 'true');
      k.querySelector('[data-platz-stand]').textContent = !frei ? 'Noch ' + rest + (rest === 1 ? ' Fundstück' : ' Fundstücke') : an ? 'Angelegt' : 'Frei';
    });
    wurzel.querySelectorAll('[data-gruppe]').forEach(function (g) {
      var p = platzVon(g.getAttribute('data-gruppe')), n = st.jeFeld[p.feld] || 0;
      g.querySelector('[data-gruppe-frei]').textContent = SCHWELLEN.filter(function (s) { return n >= s; }).length;
    });
    var angelegt = PLAETZE.map(function (p) { return teilName(st.an[p.id]); }).filter(Boolean);
    var n = st.liste.length, ri = 0;
    raenge.forEach(function (r, i) { if (n >= r.ab) ri = i; });
    var naechster = raenge[ri + 1];
    q('[data-rang-stufe]').textContent = ri + 1;
    q('[data-rang-name]').textContent = raenge[ri].name;
    q('[data-rang-naechst]').textContent = naechster ? naechster.name : 'erreicht';
    q('[data-rang-rest]').textContent = naechster ? 'noch ' + (naechster.ab - n) + (naechster.ab - n === 1 ? ' Fundstück' : ' Fundstücke') : '';
    q('[data-rang-leiste]').value = naechster ? Math.round(n / naechster.ab * 100) : 100;
    q('[data-zahl-items]').textContent = n;
    q('[data-zahl-teile]').textContent = st.frei.length;
    var quests = 0;
    var I = window.klasseSachsenItems;
    wurzel.querySelectorAll('[data-abzeichen]').forEach(function (a) {
      var ort = a.getAttribute('data-abzeichen');
      var alle = I ? I.katalog.filter(function (it) { return it.ort === ort; }).length : 0;
      var da = st.liste.filter(function (e) { return e.ort === ort; }).length;
      var sw = [1, Math.ceil(alle / 2), alle], stufe = 0;
      sw.forEach(function (x, k) { if (alle > 0 && da >= x) stufe = k + 1; });
      if (alle > 0 && da >= alle) quests++;
      a.setAttribute('data-medaille', stufe ? MEDAILLE_ID[stufe - 1] : 'keine');
      a.setAttribute('data-fertig', stufe ? 'ja' : 'nein');
      a.querySelectorAll('[data-erreicht]').forEach(function (m, k) { m.setAttribute('data-erreicht', k < stufe ? 'ja' : 'nein'); });
      a.querySelector('[data-abzeichen-wert]').textContent = stufe ? MEDAILLEN[stufe - 1] : 'Noch keine Medaille';
      a.querySelector('[data-abzeichen-stand]').textContent = da + ' von ' + alle + ' Stationen' + (stufe < 3 ? ' · ' + MEDAILLEN[stufe] + ' ab ' + sw[stufe] : ' · alle geschafft');
    });
    q('[data-zahl-quests]').textContent = quests;
    satzSetzen(wurzel, NAMEN[w.fell] + (angelegt.length ? ' trägt: ' + angelegt.join(', ') + '.' : ' trägt gerade nichts. Tippt ein freies Teil an.'));
  }

  /* Freie Teile nach dem heutigen Spielstand, für „Neu für eure Figur“ im Fundstück (station.js) */
  window.klasseSachsenFigur = { freieTeile: function () { return stand(lesen()).frei.map(function (id) { return { id: id, name: teilName(id) }; }); } };

  function start() {
    var w = lesen();
    var st = stand(w);
    figurenZeichnen(w, st);
    var anpassen = document.querySelector('[data-figur-anpassen]');
    if (anpassen) {
      var setzen = kreisEinrichten(anpassen.querySelector('[data-figur-kreis]'), function (fell) { w.fell = fell; schreiben(w); figurenZeichnen(w, st); anpassenZeichnen(anpassen, w, st); });
      anpassen.addEventListener('click', function (ev) {
        var k = ev.target.closest('[data-figur-teil]');
        if (!k) return;
        if (k.getAttribute('data-frei') !== 'ja') {
          /* Gesperrtes Teil: sagen, was noch fehlt, statt still nichts zu tun */
          var gp = platzVon(k.getAttribute('data-figur-platz'));
          satzSetzen(anpassen, k.querySelector('.fg-platz-name').textContent.replace(/\u00AD/g, '') + ': ' +
            k.querySelector('[data-platz-stand]').textContent + ' aus dem Feld ' + gp.feldName + ', dann ist es frei.');
          return;
        }
        var id = k.getAttribute('data-figur-teil'), platz = k.getAttribute('data-figur-platz');
        w.wahl[platz] = st.an[platz] === id ? '' : id;
        schreiben(w); st = stand(w); figurenZeichnen(w, st); anpassenZeichnen(anpassen, w, st);
      });
      setzen(w.fell, true);
      anpassenZeichnen(anpassen, w, st);
      window.addEventListener('sammlung-geaendert', function () { st = stand(w); figurenZeichnen(w, st); anpassenZeichnen(anpassen, w, st); });
      return;
    }
    var kreis = document.querySelector('.fg-wahl [data-figur-kreis]');
    if (kreis) kreisEinrichten(kreis, function (fell) { w.fell = fell; schreiben(w); figurenZeichnen(w, st); })(w.fell, true);
    document.addEventListener('spielstand-geaendert', function () { st = stand(w); figurenZeichnen(w, st); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* klasseSachsen · Lese-Ampel im Pflegebereich: misst deutsche Texte wie Prototyp/docs/skripte/lesbarkeit.py
   (Sätze, Wörter, Silben, Wörter je Satz, längster Satz, LIX, Wiener Sachtextformel 1, Flesch-Amstad) und bewertet sie
   mit den Zielwerten „spiel“ und „einfach“ aus SPRACHE-ZIELGRUPPE-2026-12-16.md Teil 2. Gleiche Regeln, gleiche Rundung;
   Abgleich gegen das Skript: _quelle/verwaltung/lesbarkeit_abgleich.mjs. Setzt window.klasseSachsenLesbarkeit. */
(function (wurzel) {
  'use strict';
  var VOKALE = 'aeiouyäöüéèàêâô';
  var ZWIELAUTE = { ei: 1, ai: 1, au: 1, eu: 1, 'äu': 1, ie: 1, aa: 1, ee: 1, oo: 1, ey: 1, ay: 1 };
  var AUSNAHMEN = {
    team: 1, teams: 1, game: 1, games: 1, minigame: 3, minigames: 3, online: 2, offline: 2, update: 2, updates: 2,
    code: 1, codes: 1, quiz: 1, app: 1, apps: 1, tablet: 2, tablets: 2, level: 2, museum: 3, museen: 3, idee: 2,
    ideen: 3, lineal: 3, theater: 3, toilette: 3, toiletten: 3, item: 2, items: 2,
  };
  var ABKUERZUNGEN = ['z. B.', 'z.B.', 'd. h.', 'd.h.', 'u. a.', 'u.a.', 'usw.', 'bzw.', 'ca.', 'Nr.', 'Dr.', 'St.', 'evtl.',
    'ggf.', 'inkl.', 'v. Chr.', 'n. Chr.', 'Jh.', 'Jhd.', 'Abb.', 'S.', 'u. Ä.', 'etc.', 'vgl.', 'Mio.', 'Mrd.'];
  var ORDINAL = '(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahrhundert|' +
    'Jahrtausend|Klasse|Stock|OG|Obergeschoss|Geschoss|Etage|Platz|Mal|Tag|Kapitel|Keller)';
  var PLATZ = '⁣';
  var WORT = '[A-Za-zÄÖÜäöüßéèàêâô]+(?:-[A-Za-zÄÖÜäöüßéèàêâô]+)*';
  var ZAHL = '\\d+(?:[.,]\\d+)*';
  var EINER = [1, 1, 1, 1, 1, 1, 1, 2, 1, 1];
  var ZIELE = {
    spiel: { woerter_je_satz: [10.0, 13.0], laengster_satz: [15, 25], lix: [30.0, 39.9], wstf1: [4.0, 7.0], amstad: [80.0, 60.0] },
    einfach: { woerter_je_satz: [7.0, 10.0], laengster_satz: [10, 15], lix: [25.0, 30.0], wstf1: [3.0, 4.0], amstad: [85.0, 75.0] },
  };

  /* Rundung wie Python round(x, n): nächster Wert, genau halbe Werte zur geraden Ziffer */
  function runden(x, n) {
    var f = Math.pow(10, n), y = x * f, unten = Math.floor(y);
    if (y - unten === 0.5) return (unten % 2 === 0 ? unten : unten + 1) / f;
    return Number(x.toFixed(n));
  }

  function silbenTeil(wort) {
    var w = wort.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(AUSNAHMEN, w)) return AUSNAHMEN[w];
    w = w.replace(/qu/g, 'q');
    var gruppen = w.match(new RegExp('[' + VOKALE + ']+', 'g')) || [];
    var n = 0;
    gruppen.forEach(function (g) {
      var i = 0;
      while (i < g.length) { i += ZWIELAUTE[g.slice(i, i + 2)] ? 2 : 1; n += 1; }
    });
    if (/ien$/.test(w) && gruppen.length >= 2) n += 1;
    return Math.max(n, 1);
  }
  function silben(wort) {
    return wort.split('-').filter(Boolean).reduce(function (s, t) { return s + silbenTeil(t); }, 0);
  }
  function zahlSilbenInt(n) {
    if (n < 10) return EINER[n];
    if (n < 13) return 1;
    if (n < 20) return EINER[n - 10] + 1;
    if (n < 100) return 2 + (n % 10 === 0 ? 0 : EINER[n % 10] + 1);
    if (n >= 1100 && n <= 1999) { var r = n % 100; return zahlSilbenInt(Math.floor(n / 100)) + 2 + (r ? zahlSilbenInt(r) : 0); }
    if (n < 1000) { var rh = n % 100, h = Math.floor(n / 100); return (h === 1 ? 0 : EINER[h]) + 2 + (rh ? zahlSilbenInt(rh) : 0); }
    if (n < 1000000) { var rt = n % 1000, t = Math.floor(n / 1000); return (t === 1 ? 0 : zahlSilbenInt(t)) + 2 + (rt ? zahlSilbenInt(rt) : 0); }
    return 2 * String(n).length;
  }
  function zahlSilben(t) {
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if (/^\d+$/.test(t)) return zahlSilbenInt(parseInt(t, 10));
    var teile = t.split(/[.,]/);
    return teile.filter(function (x) { return /^\d+$/.test(x); })
      .reduce(function (s, x) { return s + zahlSilbenInt(parseInt(x, 10)); }, 0) + teile.length - 1;
  }

  function bereinigen(text) {
    return text.split(/\r\n|\r|\n/).filter(function (z) { return z.indexOf('QUELLE:') !== 0; }).map(function (z) {
      z = z.replace(/<[^>]+>/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/https?:\/\/\S+/g, ' ').replace(/^\s*(#{1,6}|>|[-*•]|\d+\))\s+/, '')
        .split('**').join('').split('__').join('').split('`').join('');
      return z.replace(/\s+$/, '');
    });
  }
  function schuetzen(t) {
    ABKUERZUNGEN.forEach(function (a) { t = t.split(a).join(a.replace(/\./g, PLATZ)); });
    t = t.replace(new RegExp('\\b(\\d{1,2})\\.(?=\\s+' + ORDINAL + ')', 'g'), '$1' + PLATZ);
    return t.replace(/\.{3}|…/g, PLATZ + PLATZ + PLATZ);
  }
  function saetzeZerlegen(text) {
    var stuecke = [], akt = '';
    bereinigen(text).forEach(function (z) {
      if (!z.trim()) { if (akt.trim()) stuecke.push(akt.trim()); akt = ''; return; }
      if (akt && !/[.!?:;…"“”»«)]\s*$/.test(akt) && /^\s*[a-zäöüß]/.test(z)) akt += ' ' + z.trim();
      else if (akt) { stuecke.push(akt.trim()); akt = z.trim(); } else akt = z.trim();
    });
    if (akt.trim()) stuecke.push(akt.trim());
    var saetze = [], token = new RegExp(WORT + '|' + ZAHL);
    stuecke.forEach(function (s) {
      schuetzen(s).split(/(?<=[.!?])["“”»«’')\]]*\s+/).forEach(function (t) {
        t = t.split(PLATZ).join('.').trim();
        if (t && token.test(t)) saetze.push(t);
      });
    });
    return saetze;
  }

  function kennwerte(alle, nSaetze) {
    var w = alle.length, sil = 0, drei = 0, lang = 0, eins = 0;
    alle.forEach(function (a) { sil += a[1]; if (a[1] >= 3) drei++; if (a[2] > 6) lang++; if (a[1] === 1) eins++; });
    var ws = w / nSaetze, ms = 100 * drei / w, iw = 100 * lang / w, es = 100 * eins / w, asw = sil / w;
    return {
      silben: sil, woerter_je_satz: runden(ws, 1), anteil_3_silben: runden(ms, 1), anteil_ueber_6_buchstaben: runden(iw, 1),
      anteil_einsilbig: runden(es, 1), silben_je_wort: runden(asw, 2), lix: runden(ws + iw, 1),
      wstf1: runden(0.1935 * ms + 0.1672 * ws + 0.1297 * iw - 0.0327 * es - 0.875, 1),
      amstad: runden(180 - ws - 58.5 * asw, 1),
    };
  }

  function messen(text) {
    var saetze = saetzeZerlegen(text), satzWoerter = [], alle = [], zahlen = 0;
    var tokRe = new RegExp(WORT + '|' + ZAHL, 'g'), zahlRe = new RegExp('^' + ZAHL + '$');
    saetze.forEach(function (s) {
      var toks = s.match(tokRe) || [];
      satzWoerter.push(toks.length);
      toks.forEach(function (t) {
        if (zahlRe.test(t)) { zahlen++; alle.push([t, zahlSilben(t), t.replace(/\D/g, '').length, true]); }
        else alle.push([t, silben(t), t.replace(/-/g, '').length, false]);
      });
    });
    if (!alle.length || !saetze.length) return { fehler: 'kein Text' };
    var m = { saetze: saetze.length, woerter: alle.length, zahlen: zahlen, laengster_satz: Math.max.apply(null, satzWoerter) };
    var k = kennwerte(alle, saetze.length);
    Object.keys(k).forEach(function (x) { m[x] = k[x]; });
    m.satz_liste = saetze.map(function (s, i) { return { text: s, woerter: satzWoerter[i] }; });
    var lw = {};
    alle.forEach(function (a) { if (!a[3] && (a[1] >= 4 || a[2] > 12)) lw[a[0]] = 1; });
    m.lange_woerter = Object.keys(lw).sort(function (a, b) { return b.length - a.length || (a < b ? -1 : a > b ? 1 : 0); });
    return m;
  }

  function pruefen(m, ziel) {
    var z = ZIELE[ziel], ampel = {};
    Object.keys(z).forEach(function (k) {
      var x = m[k], gruen = z[k][0], gelb = z[k][1];
      if (k === 'amstad') ampel[k] = x >= gruen ? 'gruen' : x >= gelb ? 'gelb' : 'rot';
      else ampel[k] = x <= gruen ? 'gruen' : x <= gelb ? 'gelb' : 'rot';
    });
    return ampel;
  }

  /* Gesamturteil: unter drei Sätzen nur der längste Satz (Formeln schwanken dort stark, Teil 2), sonst das schlechteste */
  function urteil(m, ziel) {
    if (m.fehler) return { stufe: 'leer', ampel: {}, kurz: true };
    var a = pruefen(m, ziel), kurz = m.saetze < 3, werte = kurz ? [a.laengster_satz] : Object.keys(a).map(function (k) { return a[k]; });
    var stufe = werte.indexOf('rot') >= 0 ? 'rot' : werte.indexOf('gelb') >= 0 ? 'gelb' : 'gruen';
    return { stufe: stufe, ampel: a, kurz: kurz };
  }

  wurzel.klasseSachsenLesbarkeit = { messen: messen, pruefen: pruefen, urteil: urteil, ZIELE: ZIELE, silben: silben };
})(typeof window !== 'undefined' ? window : globalThis);

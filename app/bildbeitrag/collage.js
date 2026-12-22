/* klasseSachsen · Bildbeitrag (A17): Abstimmung je Feld, Ziehen oder Antippen, Regler, Rückgängig, Fertig.
   Zeichnen: bildbeitrag/collage-zeichnen.js (dieselbe Regel für Bild, Freigabe und Export). Ziehen: bildbeitrag/collage-ziehen.js.
   Gesetztes Fundstück schieben, größer, kleiner, drehen: bildbeitrag/collage-teile.js (Lage im Bauplan: plan.lagen).
   Speicher: localStorage „klassesachsen-collage“ (Bauplan), beim Abgeben „klassesachsen-beitrag“ {kennung, zeitpunkt, bauplan, zustand};
   „klassesachsen-kinder“ = Zahl der Kinder (liest auch spiele/gemeinsam.js für „Wer ist dran?“). */
(function () {
  'use strict';
  var I = window.klasseSachsenItems, C = window.klasseSachsenCollage, A = window.klasseSachsenAntworten;
  var wurzel = document.querySelector('.bb-werkstatt');
  if (!I || !C || !A || !wurzel || !window.klasseSachsenZiehen || !window.klasseSachsenTeile) return;
  var SPEICHER = 'klassesachsen-collage', BEITRAG = 'klassesachsen-beitrag', KINDER = 'klassesachsen-kinder';
  var SCHILD_UNTEN = 0.94; // Schild belegter Felder unter dem Ring, am unteren Bildrand darüber (seite-collage.mjs)
  var HERZ = { wappen: 'In der Mitte', burgfenster: 'In der Rosette', teller: 'In der Mitte' };
  // Einfache Sprache: der Schalter lädt die Seite neu, darum reicht der Stand beim Laden
  var EINFACH = document.documentElement.getAttribute('data-einst-sprache') === 'einfach';
  var T = function (normal, einfach) { return EINFACH ? einfach : normal; };
  var $ = function (s, w) { return (w || document).querySelector(s); };
  var $$ = function (s, w) { return [].slice.call((w || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var feld = function (id) { return I.felder.filter(function (f) { return f.id === id; })[0]; };
  var canvas = $('.bb-canvas', wurzel), ctx = canvas.getContext('2d'), rahmen = $('.bb-rahmen', wurzel);
  var dran = {}; // je Feld die Fundstücke, nach denen in dieser Runde schon gefragt wurde (Kindersicht 22.12.2026)
  var plan = laden(), zurueck = [], vor = [], aufgenommen = null, bilder = {}, kinder = kinderLesen(), mitteNeu = '';
  var imFlug = '', gehtGerade = false; // Feld, dessen Fundstück gerade ins Bild rutscht; Bild ist abgegeben, die Freigabe öffnet sich
  // Familien geben ihr Bild selbst frei, ohne Lehrkraft (spielwelt/spielstand.js gruppe.art)
  var FAMILIE = (function () { var st = window.klasseSachsenSpielstand, g = st && st.lesen().gruppe; return !!g && g.art === 'familie'; })();
  var ruhig = function () { var e = window.klasseSachsenEinstellungen; return !e || e.ruhig(); };
  var klang = function (name) { var k = window.klasseSachsenKlang; if (k) k.ton(name); };
  var gewaehlt = '', angetippt = false, teile = null; // Fundstück im Bild, für das Größer, Kleiner und Drehen gelten

  function laden() {
    try {
      var p = JSON.parse(window.localStorage.getItem(SPEICHER) || 'null');
      if (p && p.v === 1 && p.felder) return ohneBeispielHaende(p);
    } catch (fehler) { meldenSpaeter('Gespeichertes Bild nicht lesbar. Ihr seht das Beispiel.'); }
    var b = JSON.parse(JSON.stringify(I.beispielBauplan)), st = window.klasseSachsenSpielstand;
    // „Ganz neu anfangen“: leeres Bild, sonst lägen Fundstücke darin, die die Gruppe noch gar nicht hat
    if (st && st.neuBegonnen && st.neuBegonnen()) { b.felder = {}; b.stimmen = {}; b.lagen = {}; b.minderheit = null; b.aktiv = 'macht'; return b; }
    b.beispiel = true; return b; // Beispiel sichtbar gekennzeichnet (UX-099)
  }
  /** Bis 22.12.2026 lagen im Beispiel bei „Raum“ schon 3 und 2 Hände, die niemand gehoben hat: unverändert gespeichert zählen sie nicht */
  function ohneBeispielHaende(p) {
    var r = p.beispiel && !p.felder.raum && p.stimmen && p.stimmen.raum;
    if (r && r['burg-oder-schloss'] === 3 && r.basaltsaeule === 2) delete p.stimmen.raum;
    return p;
  }
  function speichern() {
    try { window.localStorage.setItem(SPEICHER, JSON.stringify(plan)); } catch (fehler) { melden('Speichern geht gerade nicht. Euer Bild bleibt, bis ihr die Seite schließt.'); }
  }
  function meldenSpaeter(t) { window.setTimeout(function () { melden(t); }, 600); }
  // Handprüfung 21.12.2026 B8 (4.1.3): der Handzähler sagt Fundstück und Einheit an, und erst, wenn jemand an seinen Knöpfen steht (nicht beim Laden)
  document.addEventListener('focusin', function (ev) {
    var k = ev.target && ev.target.closest && ev.target.closest('[data-hand]'), w = k && k.closest('.bb-hand') && k.closest('.bb-hand').querySelector('.bb-hand-wert');
    if (w) w.setAttribute('aria-live', 'polite');
    var kk = ev.target && ev.target.closest && ev.target.closest('[data-kinder]'), kw = kk && kk.closest('.bb-kinder') && kk.closest('.bb-kinder').querySelector('.bb-kinder-wert');
    if (kw) kw.setAttribute('aria-live', 'polite');
  });
  function melden(t) { var m = $('[data-meldung]'); if (m) { m.textContent = ''; window.setTimeout(function () { m.textContent = t; }, 30); } }
  function merken() { zurueck.push(JSON.stringify(plan)); if (zurueck.length > 60) zurueck.shift(); vor = []; plan.beispiel = false; plan.ki = null; }

  // ------------------------------------------------------------ Wie viele Kinder stimmen ab
  function gezaehlt(f) { var st = plan.stimmen[f] || {}; return Object.keys(st).reduce(function (a, id) { return a + st[id]; }, 0); }
  /** Gespeicherte Zahl der Kinder, sonst die Beispielgruppe (5); nie kleiner als schon gezählte Hände. */
  function kinderLesen() {
    var n = 0;
    try { n = Number(window.localStorage.getItem(KINDER)); } catch (fehler) { n = 0; /* kein Speicher: Beispielgruppe */ }
    return Math.max(n >= 2 && n <= 30 ? Math.round(n) : 5, Math.max.apply(null, I.felder.map(function (f) { return gezaehlt(f.id); })));
  }
  function kinderAendern(schritt) {
    var f = plan.aktiv, n = Math.max(2, Math.min(30, kinder + schritt));
    if (n < gezaehlt(f)) { tafelMeldung(f, T('Ihr habt schon ' + gezaehlt(f) + ' Hände gezählt. Nehmt zuerst eine Hand weg.', 'Nehmt erst eine Hand weg.')); return; }
    tafelMeldung(f); kinder = n;
    try { window.localStorage.setItem(KINDER, String(n)); } catch (fehler) { melden('Speichern geht gerade nicht. Die Zahl gilt, bis ihr die Seite schließt.'); }
    anzeigen();
  }

  // ------------------------------------------------------------ Zeichnen und Anzeige
  // Form und schon geladene Fundstücke stehen sofort da, fehlende Bilder kommen dazu (kein leeres Feld beim Öffnen am Handy)
  function malen() {
    var p = plan;
    if (imFlug) { p = Object.assign({}, plan, { felder: Object.assign({}, plan.felder) }); delete p.felder[imFlug]; } // erst zeichnen, wenn es angekommen ist
    C.zeichnen(ctx, canvas.width, p, bilder, { editor: true });
  }
  function dazu(b) { Object.keys(b).forEach(function (k) { bilder[k] = b[k]; }); malen(); }
  function zeichnen() {
    var extra = gesammelt().map(function (it) { return C.bildSchluessel(it.id, plan.seiten[it.id]); });
    malen();
    C.bilderLaden(plan).then(function (b) { dazu(b); return C.bilderLaden(plan, extra); }).then(dazu);
    rahmen.setAttribute('data-vorlage', plan.vorlage);
    $$('.bb-feld', wurzel).forEach(function (b) {
      var id = b.getAttribute('data-feld'), e = plan.felder[id], it = e && I.item(e.id);
      if (id !== 'minderheit') { b.setAttribute('data-belegt', it ? 'ja' : 'nein'); $('.bb-feld-sr', b).textContent = ': ' + (it ? it.name : 'leer'); }
      feldLage(id, b);
    });
    anzeigen();
  }
  /** Bedienfläche eines Felds: auf dem Platz (--px, --py, --pd, gilt beim Einsetzen), sonst dort, wo das Fundstück liegt (--x, --y, --d) */
  function feldLage(id, knopf) {
    var b = knopf || $('.bb-feld[data-feld="' + id + '"]'), p = C.lage(plan.vorlage, plan.anordnung)[id], pct = function (v) { return (v * 100).toFixed(2) + '%'; };
    var t = id !== 'minderheit' && C.eigen(plan, id) ? C.teil(plan, id) : null, x = t ? t.x : p.mx, y = t ? t.y : p.my, d = p.mass * 1.18 * (t ? t.g : 1);
    var werte = { x: x, y: y, d: d, px: p.mx, py: p.my, pd: p.mass * 1.18 };
    Object.keys(werte).forEach(function (k) { b.style.setProperty('--' + k, pct(werte[k])); });
    b.style.zIndex = t ? 2 + plan.lagen[id].z : '';
    // Schild am Bildrand: über den Ring, wenn es unten nicht ganz ins Bild passt (kleines Bild am Handy), und so weit zur Mitte, dass der Name ganz zu lesen ist
    var schild = $('.bb-feld-marke', b), W = canvas.clientWidth;
    b.toggleAttribute('data-schild', y + d / 2 > SCHILD_UNTEN || (W > 0 && (y + d / 2) * W + schild.offsetHeight - 4 > W));
    var halb = schild.offsetWidth / 2 + 4, sx = t && W ? Math.max(halb - x * W, 0) + Math.min(W - halb - x * W, 0) : 0;
    b.style.setProperty('--sx', sx.toFixed(1) + 'px');
  }

  function anzeigen() {
    var voll = I.felder.filter(function (f) { return plan.felder[f.id]; }), offen = I.felder.filter(function (f) { return !plan.felder[f.id]; });
    var ok = offen.length === 0;
    $('[data-fortschritt-zahl]').textContent = voll.length;
    I.felder.forEach(function (f) {
      var an = !!plan.felder[f.id];
      $('[data-punkt="' + f.id + '"]').classList.toggle('an', an);
      $('[data-reiter="' + f.id + '"]').setAttribute('data-belegt', an ? 'ja' : 'nein');
      var e = plan.felder[f.id], im = $('[data-im-feld="' + f.id + '"]');
      im.innerHTML = e ? 'Im Feld: <b>' + esc(I.item(e.id).name) + '</b>' : 'Das Feld ist noch leer.';
      im.toggleAttribute('data-leer', !e);
      var knopf = $('[data-einsetzen="' + f.id + '"]'), k = $('[data-einsetzen-text]', knopf), n = kandidaten(f.id).length;
      // Vor der ersten Hand „Jetzt abstimmen“, dann führt der Knopf durch alle Fundstücke der Runde; erst danach gibt es einen Gewinner (Kindersicht 22.12.2026)
      var fest = entschieden(f.id), los = n > 1 && !fest && rundeLaeuft(f.id), noch = los ? ungefragt(f.id) : null, runde = los && zumZaehlen(f.id);
      k.textContent = n < 2 ? 'Fundstück einsetzen' : !los ? (e ? 'Neu abstimmen' : 'Jetzt abstimmen') : noch ? T('Weiter: Wer ist für', 'Weiter: Wer will') : gezaehlt(f.id) ? 'Gewinner ins Bild setzen' : 'Hände zählen';
      // Gelb ist immer der nächste Schritt: leeres Feld „Gewinner ins Bild setzen“, sobald alle dran waren und ein Fundstück vorn liegt
      // (Probespiel 21.12.2026: vorher ruhig), volles Feld „Weiter zu …“, alles voll „Bild abgeben“
      var haupt = !ok && (!e || runde) && (n === 1 || (n > 1 && !los) || !!noch || !!vorn(f.id)), weiter = !ok && !(e && runde) && (e || !n) ? naechstesOffen(f.id) : null, w = $('[data-weiter="' + f.id + '"]');
      knopf.classList.toggle('haupt', haupt); knopf.classList.toggle('neben', !haupt);
      knopf.hidden = (!!e && n < 2) || !n;
      // Was der Knopf tut, steht darunter: das Fundstück mit den meisten Händen
      var wer = $('[data-einsetzen-wer]', knopf), sieger = haupt && los && !noch ? vorn(f.id) : '';
      wer.hidden = !sieger && !noch; wer.textContent = noch ? '„' + ohneFrage(noch.name) + '“?' : sieger ? '„' + I.item(sieger).name + '“ mit ' + plan.stimmen[f.id][sieger] + (plan.stimmen[f.id][sieger] === 1 ? ' Hand' : ' Händen') : '';
      knopf.toggleAttribute('data-hauptaktion', haupt && plan.aktiv === f.id);
      w.hidden = !weiter;
      if (weiter) $('[data-weiter-text]', w).textContent = T('Weiter zu ', 'Weiter: ') + weiter.name;
      w.toggleAttribute('data-hauptaktion', !!weiter && plan.aktiv === f.id);
      $('[data-kinder-stand="' + f.id + '"]').textContent = gezaehlt(f.id) + ' von ' + kinder + ' Händen';
      $('[data-tafel="' + f.id + '"] [data-tafel-hilfe]').textContent = !n ? '' : n < 2 ? T('Ihr habt ein Fundstück für dieses Feld. Setzt es ein.', 'Ihr habt ein Fundstück. Setzt es ein.')
        : gezaehlt(f.id) || e ? T('Stimmt mit Handzeichen ab. Die meisten Hände gewinnen.', 'Stimmt mit der Hand ab. Die meisten Hände gewinnen.')
        : T('Stimmt ab: Wer ist für welches Fundstück? Hand hoch!', 'Stimmt ab! Wer will welches Fundstück? Hand hoch!');
      $('[data-tafel="' + f.id + '"]').toggleAttribute('data-ohne-hilfe', gezaehlt(f.id) > 0 || !!e); // Handy, Tablet: Zähl-Hinweis weg, sobald gezählt oder gesetzt
    });
    $$('[data-kinder-zahl]').forEach(function (o) { o.textContent = kinder; });
    var fertig = $('[data-fertig]');
    fertig.setAttribute('aria-disabled', ok ? 'false' : 'true');
    fertig.toggleAttribute('data-hauptaktion', ok);
    wurzel.toggleAttribute('data-voll', ok); // Handy: „Bild abgeben“ steht dann direkt unter dem Bild (stil/bildbeitrag.css)
    // Am Knopf selbst steht, welche Felder noch fehlen (Bewerter 3: mit 5 von 6 Feldern war nicht klar, warum nichts geschieht)
    var namen = offen.map(function (f) { return f.name; });
    $('[data-fertig-hinweis]').hidden = !ok;
    $('[data-fertig-hinweis]').textContent = 'Alle 6 Felder sind voll. Gebt euer Bild ab, dann ' + (FAMILIE ? 'gebt ihr es selbst frei.' : 'schaut es eure Lehrkraft an.');
    abgabeZeigen();
    $('[data-fertig-fehlt]').hidden = ok;
    $('[data-fertig-fehlt]').textContent = ok ? '' : 'Erst noch füllen: '
      + (namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] : namen[0]);
    var m = C.minderheit(plan), mi = m && I.item(m.id);
    $('[data-minderheit-name]').textContent = mi ? A.mitteSatz(plan)
      : HERZ[plan.vorlage] + T(': noch leer. Hier landet das Fundstück auf Platz zwei.', ': noch leer. Hier kommt Platz zwei hin.');
    var neu = $('[data-mitte-neu]'); neu.textContent = mitteNeu; neu.hidden = !mitteNeu;
    $('[data-minderheit-zeile]').classList.toggle('bb-minderheit-zeile--neu', !!mitteNeu);
    $('.bb-feld--minderheit .sr').textContent = ': ' + (mi ? mi.name : 'leer');
    $('.bb-feld--minderheit').setAttribute('data-belegt', mi ? 'ja' : 'nein');
    $('[data-aktion="rueckgaengig"]').disabled = !zurueck.length;
    $('[data-aktion="wiederholen"]').disabled = !vor.length;
    var demo = $('[data-beispiel-demo]'); if (demo) demo.hidden = !plan.beispiel;
    if (gewaehlt && !plan.felder[gewaehlt]) angetippt = false;
    $$('[data-teil]').forEach(function (b) { b.disabled = !gewaehlt || !plan.felder[gewaehlt]; });
    A.zeigen(plan);
    werkzeugReihe();
    leisteZeigen();
  }
  // ------------------------------------------------------------ Schon abgegeben (Logikprüfung 22.12.2026: neues Abgeben löschte die Freigabe still)
  /** Beitrag, der wartet oder freigegeben ist; gleich = das Bild in der Werkstatt ist noch dasselbe */
  function abgegeben() {
    var b = null, kern = function (p) { return JSON.stringify([p.vorlage, p.anordnung, p.stimmung, p.groesse, p.felder, p.lagen || {}, p.stimmen, p.ki || null]); };
    try { b = JSON.parse(window.localStorage.getItem(BEITRAG) || 'null'); } catch (fehler) { b = null; /* kein Speicher: nichts abgegeben */ }
    if (!b || b.v !== 1 || !b.bauplan || (b.zustand !== 'wartet' && b.zustand !== 'freigegeben')) return null;
    return { frei: b.zustand === 'freigegeben', gleich: kern(b.bauplan) === kern(plan) };
  }
  /** Satz und Knopf der Abgabe sagen, dass das Bild schon wartet oder freigegeben ist; unverändert führt der Knopf nur zum Ansehen */
  function abgabeZeigen() {
    var a = abgegeben(), hinweis = $('[data-fertig-hinweis]'), wort = $('.bb-abgeben-zeile').childNodes[1];
    wort.textContent = a && a.gleich ? 'Bild ansehen ' : 'Bild abgeben ';
    if (!a) return;
    hinweis.hidden = false;
    hinweis.textContent = a.gleich ? (a.frei ? 'Euer Bild ist schon freigegeben.' : 'Euer Bild ist abgegeben. ' + (FAMILIE ? 'Ihr müsst es noch freigeben.' : 'Es wartet auf eure Lehrkraft.'))
      : 'Ihr habt euer Bild geändert. ' + (a.frei ? 'Freigegeben ist noch das alte Bild.' : 'Gebt es noch einmal ab.');
  }
  function zumZaehlen(f) { return !!aufgenommen && I.item(aufgenommen).feld === f; }
  /** Die Runde läuft, sobald ein Fundstück zum Zählen offen steht oder eine Hand gezählt ist */
  function rundeLaeuft(f) { return zumZaehlen(f) || gezaehlt(f) > 0; }
  /** Nächstes Fundstück, nach dem in dieser Runde noch niemand gefragt hat */
  function ungefragt(f) {
    var st = plan.stimmen[f] || {};
    return kandidaten(f).filter(function (it) { return !(dran[f] && dran[f][it.id]) && !st[it.id]; })[0] || null;
  }
  /** Fundstück mit den meisten Händen, bei Gleichstand keins (gleiche Regel: vorn() in _quelle/bildbeitrag/seite-collage.mjs) */
  function vorn(f) {
    var st = plan.stimmen[f] || {}, l = kandidaten(f).filter(function (it) { return st[it.id] > 0; }).sort(function (a, b) { return st[b.id] - st[a.id]; });
    return l.length && (!l[1] || st[l[1].id] < st[l[0].id]) ? l[0].id : '';
  }
  /** Nächstes leeres Feld nach f, der Reihe nach im Kreis (gleiche Regel wie naechstesOffen() in _quelle/bildbeitrag/seite-collage.mjs) */
  function naechstesOffen(f) {
    var l = I.felder, i = l.map(function (x) { return x.id; }).indexOf(f);
    for (var k = 1; k < l.length; k++) { var x = l[(i + k + l.length) % l.length]; if (!plan.felder[x.id]) return x; }
    return null;
  }
  /** Kleiner, Größer, Drehen stehen erst nach dem Antippen eines Fundstücks im Bild, direkt am Fundstück:
   * über dem Ring, sonst unter Ring und Schild, sonst über der Mitte des Rings. Die Leiste liegt im Rahmen des Bildes; ist das Bild
   * schmaler als die Leiste (kleine Handys), ragt sie über den Rahmen, nie über den Rand des Fensters. */
  function leisteZeigen() {
    var l = $('[data-teil-leiste]', wurzel), f = gewaehlt, an = !!(angetippt && f && plan.felder[f] && !aufgenommen);
    l.hidden = !an;
    if (!an) return;
    var b = $('.bb-feld[data-feld="' + f + '"]'), lw = $('.bb-rahmen', wurzel).getBoundingClientRect(), r = b.getBoundingClientRect();
    var schild = $('.bb-feld-marke', b).getBoundingClientRect(), rand = 6, abstand = 8, fenster = document.documentElement.clientWidth;
    var lb = l.offsetWidth, lh = l.offsetHeight, x = r.left + r.width / 2 - lw.left;
    var oben = Math.min(r.top, b.hasAttribute('data-schild') ? schild.top : r.top) - lw.top, unten = Math.max(r.bottom, schild.bottom) - lw.top;
    var top = oben - abstand - lh;
    if (top < rand) top = unten + abstand;
    if (top + lh > lw.height - rand) top = Math.max(rand, r.top - lw.top + r.height / 2 - lh / 2);
    var links = lb + 2 * rand <= lw.width ? Math.min(Math.max(x - lb / 2, rand), lw.width - lb - rand)
      : Math.min(Math.max(x - lb / 2, rand - lw.left), fenster - rand - lw.left - lb);
    l.style.left = links + 'px';
    l.style.top = top + 'px';
  }
  function antippen() { angetippt = true; leisteZeigen(); }

  // ------------------------------------------------------------ Kandidaten je Feld
  function gesammelt() { return I.gesammelt().map(function (e) { return I.item(e.id); }).filter(Boolean); }
  function kandidaten(f) { return gesammelt().filter(function (it) { return it.feld === f; }); }
  function bildVon(it) { return C.bildSchluessel(it.id, plan.seiten[it.id]); }
  function ortText(it) { return I.orte[it.ort].kurz; }

  function wendeSeite(it, seite) { return it.wende.filter(function (w) { return w.id === seite; })[0] || it.wende[0]; }
  function wendeSatz(it, seite) { var s = wendeSeite(it, seite).satz; return T(s.normal, s.einfach); }
  function haendeText(n) { return n + (n === 1 ? ' Hand' : ' Hände'); }
  /** Zahl der Hände überall zeigen: im Zähler und unter dem Namen (dort nur, wenn jemand die Hand gehoben hat) */
  function haendeZeigen(id, n) {
    var z = $('[data-hand-zahl="' + id + '"]'), e = $('[data-hand-einheit="' + id + '"]'), t = $('[data-haende-text="' + id + '"]');
    if (z) z.textContent = n;
    if (e) e.textContent = n === 1 ? 'Hand' : 'Hände';
    if (t) { t.textContent = haendeText(n) + ' dafür'; t.hidden = !n; }
  }
  /** Gleiche Struktur wie kandidat() in _quelle/bildbeitrag/seite-collage.mjs: Seite und Zähler erscheinen erst nach dem Antippen */
  function kandidatHtml(it, f) {
    var n = (plan.stimmen[f] || {})[it.id] || 0, seite = plan.seiten[it.id] || (it.wende && it.wende[0].id);
    var wende = it.wende ? '<fieldset class="bb-wende"><legend>' + esc(it.frage) + '</legend>' + it.wende.map(function (w) {
      return '<label><input type="radio" name="wende-' + it.id + '" value="' + w.id + '" data-wende="' + it.id + '"' + (seite === w.id ? ' checked' : '') + '><span>' + esc(w.name) + '</span></label>';
    }).join('') + '</fieldset><p class="bb-wende-satz" data-wende-satz="' + it.id + '">' + esc(wendeSatz(it, seite)) + '</p>' : '';
    return '<li class="bb-kandidat" data-item="' + it.id + '">'
      + '<button type="button" class="bb-kandidat-bild" data-aufnehmen="' + it.id + '" aria-pressed="false" aria-label="' + esc(it.name) + ' aufnehmen und ins Bild ziehen"><img src="bildbeitrag/items/' + bildVon(it) + '.webp" width="768" height="768" alt="" decoding="async"></button>'
      + '<div class="bb-kandidat-text"><strong>' + esc(it.name) + '</strong><span>' + esc(ortText(it)) + '</span><span class="bb-kandidat-haende" data-haende-text="' + it.id + '"' + (n ? '' : ' hidden') + '>' + haendeText(n) + ' dafür</span></div>'
      + '<div class="bb-kandidat-mehr"><p class="bb-hand-frage">' + esc(frage(it)) + '</p>' + (wende ? '<div class="bb-wende-block">' + wende + '</div>' : '') + '<div class="bb-hand" role="group" aria-label="Hände für ' + esc(it.name) + '">'
      + '<button type="button" class="bb-hand-knopf" data-hand="-1" data-hand-item="' + it.id + '" aria-label="Eine Hand weniger für ' + esc(it.name) + '"><svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#bb-minus"/></svg></button>'
      + '<span class="bb-hand-wert" aria-atomic="true"><span class="sr">' + esc(it.name) + ': </span><output class="bb-hand-zahl" data-hand-zahl="' + it.id + '">' + n + '</output> <span data-hand-einheit="' + it.id + '">' + (n === 1 ? 'Hand' : 'Hände') + '</span></span>'
      + '<button type="button" class="bb-hand-knopf" data-hand="1" data-hand-item="' + it.id + '" aria-label="Eine Hand mehr für ' + esc(it.name) + '"><svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#bb-plus"/></svg></button></div></div></li>';
  }
  /** Orte, an denen es Fundstücke für das Feld gibt */
  function fundorte(f) {
    return I.katalog.filter(function (it) { return it.feld === f; }).map(ortText).filter(function (o, i, l) { return l.indexOf(o) === i; }).join(', ');
  }
  var sammlungStand = '';
  function sammlungSchluessel() { return gesammelt().map(function (it) { return it.id; }).sort().join(','); }
  function listenBauen() {
    sammlungStand = sammlungSchluessel();
    I.felder.forEach(function (f) {
      var liste = kandidaten(f.id), ul = $('[data-kandidaten="' + f.id + '"]');
      ul.style.setProperty('--spalten', Math.max(1, Math.min(3, liste.length)));
      ul.innerHTML = liste.length ? liste.map(function (it) { return kandidatHtml(it, f.id); }).join('')
        : '<li class="bb-kandidat-leer">' + T('Für dieses Feld fehlt euch noch ein Fundstück. Ihr findet es hier: ', 'Hier fehlt noch ein Fundstück. Ihr findet es hier: ') + esc(fundorte(f.id)) + '. <a href="karte.html">Zur Karte</a></li>';
      $('[data-einsetzen="' + f.id + '"]').disabled = !liste.length;
      $('[data-kinder-zeile="' + f.id + '"]').hidden = liste.length < 2;
      tafelMeldung(f.id);
    });
    // eine schon aufgenommene Karte bleibt nach dem Neuaufbau aufgenommen
    $$('[data-aufnehmen]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-aufnehmen') === aufgenommen ? 'true' : 'false'); });
    $$('.bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--auf', !!aufgenommen && k.getAttribute('data-item') === aufgenommen); });
  }

  // ------------------------------------------------------------ Einsetzen
  /** Hinweis zur Abstimmung, für alle sichtbar neben dem Knopf (an der Stelle von „Im Feld: …“, nichts verschiebt sich);
   *  bei Gleichstand sind die Karten mit gleich vielen Händen umrandet. Ohne Text: Hinweis weg. */
  function tafelMeldung(f, text, gleich, still) {
    var p = $('[data-tafel-meldung="' + f + '"]'); if (!p) return;
    p.textContent = text || ''; p.hidden = !text;
    $('[data-im-feld="' + f + '"]').hidden = !!text;
    $$('[data-tafel="' + f + '"] .bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--gleich', !!gleich && gleich.indexOf(k.getAttribute('data-item')) >= 0); });
    if (text && !still) { melden(text); [$('[data-einsetzen="' + f + '"]'), p].forEach(function (x) { if (x) x.scrollIntoView({ behavior: 'auto', block: 'nearest' }); }); if (aufgenommen && I.item(aufgenommen).feld === f && kandidaten(f).length > 1) nachziehen(I.item(aufgenommen), true); } // Knopf und Hinweis zusammen, am Handy über den Werkzeugen
  }
  /** Handy quer: die Antworten schieben sich über das stehende Bild; nach Einsetzen und Rückgängig bleiben die Werkzeuge darunter frei */
  function werkzeugFrei() {
    var drueber = $('.bb-antworten', wurzel).getBoundingClientRect().top - 8 - $('.bb-werkzeug', wurzel).getBoundingClientRect().bottom;
    if (drueber < 0) window.scrollBy(0, drueber);
  }
  /** Der nächste Knopf steht ganz über der festen Leiste (WCAG 2.4.11); der Fokus geht mit, wenn der alte Knopf seine Aufgabe erledigt hat */
  function naechsterKnopf(knopf, fokus) {
    if (fokus) knopf.focus({ preventScroll: true });
    var lade = knopf.closest('[data-schublade]'), innen = lade && /auto|scroll/.test(window.getComputedStyle(lade).overflowY) ? knopf.getBoundingClientRect().bottom + 10 - lade.getBoundingClientRect().bottom : 0;
    if (innen > 0) lade.scrollTop += innen; // Computer: die Schublade rollt in sich
    var fehlt = knopf.getBoundingClientRect().bottom + 12 - unterkante();
    if (fehlt > 0) window.scrollBy(0, fehlt);
  }
  function setzen(f, id, gegen, start) {
    var alt = C.minderheit(plan), warDran = document.activeElement;
    tafelMeldung(f);
    if (aufgenommen) aufnehmen(aufgenommen);
    merken();
    plan.felder[f] = { id: id, seite: plan.seiten[id] || null, stimmen: ((plan.stimmen[f] || {})[id]) || 0, gegen: gegen || [] };
    var wechsel = mitteWechsel(alt, C.minderheit(plan));
    imFlug = ruhig() ? '' : f;
    nachAenderung(wechsel.kurz);
    // Wechsel der Mitte für alle sichtbar am Knopf, an dem gerade abgestimmt wurde (Bewerter 3 Nr. 5, 20.12.2026)
    if (wechsel.kurz) tafelMeldung(f, wechsel.kurz + ' ' + wechsel.neu, null, true);
    melden(I.item(id).name + ' ist jetzt im Feld ' + feld(f).name + '.' + wechsel.satz);
    inBlick(rahmen, 'center');
    werkzeugFrei();
    // Der nächste gelbe Knopf, „Weiter zu …“ oder „Bild abgeben“, steht danach ganz im Fenster (Kindersicht 22.12.2026)
    var naechster = C.vollstaendig(plan) ? $('[data-fertig]') : $('[data-weiter="' + f + '"]');
    if (!naechster.hidden) naechsterKnopf(naechster, !!warDran && (warDran === document.body || !!warDran.closest('[data-tafel="' + f + '"]')));
    hineinrutschen(f, id, start, function () {
      if (imFlug === f) imFlug = '';
      malen(); klang('ablegen'); feldLeuchten(f);
      if (wechsel.kurz) feldLeuchten('minderheit');
      if (C.vollstaendig(plan)) feiern();
    });
  }
  /** Das Fundstück rutscht von seiner Karte (oder vom Finger) sichtbar auf seinen Platz im Bild; bei „Weniger Bewegung“ liegt es sofort dort */
  function hineinrutschen(f, id, start, angekommen) {
    var ziel = $('.bb-feld[data-feld="' + f + '"]').getBoundingClientRect(), karte = $('[data-aufnehmen="' + id + '"] img');
    var von = start || (karte && karte.offsetWidth ? karte.getBoundingClientRect() : null);
    if (!imFlug || !von || !rahmen.animate || ziel.bottom < 0 || ziel.top > window.innerHeight) { angekommen(); return; }
    var g = ziel.width / 1.18, x = ziel.left + ziel.width / 2, y = ziel.top + ziel.height / 2;
    var dx = von.left + von.width / 2 - x, dy = Math.min(von.top + von.height / 2, window.innerHeight - 20) - y;
    var b = document.createElement('img');
    b.className = 'bb-flug'; b.alt = ''; b.setAttribute('aria-hidden', 'true'); b.src = 'bildbeitrag/items/' + bildVon(I.item(id)) + '.webp';
    b.style.cssText = 'left:' + (x - g / 2) + 'px;top:' + (y - g / 2) + 'px;width:' + g + 'px;height:' + g + 'px';
    document.body.appendChild(b);
    var lauf = b.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + von.width / g + ') rotate(-8deg)', easing: 'cubic-bezier(.35, 0, .25, 1)' },
      { transform: 'translate(0, 0) scale(1.18) rotate(3deg)', offset: 0.76, easing: 'ease-out' },
      { transform: 'none' }], { duration: 560 });
    lauf.onfinish = lauf.oncancel = function () { b.remove(); angekommen(); };
  }
  /** Alle Felder voll oder Bild abgegeben: der Rahmen hebt sich kurz, ein Goldglanz läuft über das Bild (stil/bildbeitrag.css) */
  function feiern() {
    rahmen.classList.remove('bb-rahmen--feier'); void rahmen.offsetWidth; rahmen.classList.add('bb-rahmen--feier');
  }
  /** Wechselt das Fundstück in der Mitte, sagen es die Zeile unter dem Bild, der Hinweis am Knopf (kurz) und die Ansage (satz), mit dem
   *  Grund, wenn er an den Händen abzulesen ist (Regel minderheit() in collage-zeichnen.js): Platz zwei hat mehr Hände, oder gleich viele
   *  und es war knapper. Wortlaut nach Bewerter 3 Nr. 5 (20.12.2026): „Jetzt war es bei Raum noch knapper. Darum wechselt die Mitte.“ */
  function mitteWechsel(alt, neu) {
    if (!neu) return { kurz: '', neu: '', satz: alt ? ' Die Mitte ist jetzt leer.' : '' };
    if (alt && alt.id === neu.id) return { kurz: '', neu: '', satz: '' };
    var name = I.item(neu.id).name, nachher = 'Neu in der Mitte: „' + name + '“.';
    if (!alt) return { kurz: T('Jetzt gibt es einen Platz zwei.', 'Jetzt gibt es Platz zwei.'), neu: nachher, satz: ' Neu in der Mitte: ' + name + '.' };
    var da = I.felder.some(function (f) { var e = plan.felder[f.id]; return e && e.gegen.some(function (g) { return g.id === alt.id && g.stimmen === alt.stimmen; }); });
    var fn = da && neu.feld && feld(neu.feld) ? feld(neu.feld).name : '';
    var grund = !fn ? '' : neu.stimmen > alt.stimmen ? T('Bei ' + fn + ' hatte Platz zwei mehr Hände.', 'Bei ' + fn + ' gab es mehr Hände für Platz zwei.')
      : neu.stimmen === alt.stimmen && neu.abstand < alt.abstand ? T('Bei ' + fn + ' war es noch knapper.', 'Bei ' + fn + ' war es knapper.') : '';
    return { kurz: grund ? grund + ' Darum wechselt die Mitte.' : 'Die Mitte wechselt.', neu: nachher, satz: ' ' + (grund ? grund + ' ' : '') + 'Neu in der Mitte: ' + name + '.' };
  }
  /** Die Hände im Feld sind die, mit denen zuletzt entschieden wurde: „Neu abstimmen“ beginnt dann wieder bei null. */
  function entschieden(f) {
    var e = plan.felder[f], st = plan.stimmen[f] || {};
    return !!e && gezaehlt(f) > 0 && (st[e.id] || 0) === e.stimmen && Object.keys(st).every(function (id) {
      return id === e.id || !st[id] || e.gegen.some(function (g) { return g.id === id && g.stimmen === st[id]; });
    });
  }
  function neueRunde(f) {
    merken(); plan.stimmen[f] = {}; dran[f] = {};
    kandidaten(f).forEach(function (it) { haendeZeigen(it.id, 0); });
    nachAenderung(); fragen(f, kandidaten(f)[0].id, 'Neue Runde. ');
  }
  function ohneFrage(name) { return name.replace(/\?$/, ''); } // „Burg oder Schloss?“ steht sonst mit zwei Fragezeichen da
  function frage(it) { return T('Wer ist für', 'Wer will') + ' „' + ohneFrage(it.name) + '“? Hand hoch!'; }
  /** Dieses Fundstück ist dran: es steht zum Zählen offen, darüber die Frage an alle, der Fokus liegt auf Plus (Kindersicht 22.12.2026) */
  function fragen(f, id, vorab) {
    tafelMeldung(f);
    if (aufgenommen !== id) aufnehmen(id);
    nachziehen(I.item(id), true); // der Fuß steht erst nach dem ersten Rollen richtig: so rückt Plus beim Zählen nicht mehr
    melden((vorab || '') + frage(I.item(id)) + ' Tippt für jede Hand auf Plus.');
    $('[data-hand="1"][data-hand-item="' + id + '"]').focus({ preventScroll: true });
  }
  /** Unterlegene der Abstimmung; wer mehr Hände hat als das eingesetzte Fundstück (ohne Abstimmung gezogen), ist nicht Platz zwei. */
  function verlierer(f, sieger) {
    var st = plan.stimmen[f] || {};
    return Object.keys(st).filter(function (id) { return id !== sieger && st[id] > 0 && st[id] <= (st[sieger] || 0); })
      .map(function (id) { return { id: id, seite: plan.seiten[id] || null, stimmen: st[id] }; });
  }
  function einsetzen(f) {
    var liste = kandidaten(f), st = plan.stimmen[f] || {};
    if (!liste.length) return;
    if (liste.length === 1) { setzen(f, liste[0].id, []); return; }
    if (entschieden(f)) { neueRunde(f); return; }
    if (!rundeLaeuft(f)) { dran[f] = {}; fragen(f, liste[0].id); return; }
    var noch = ungefragt(f);
    if (noch) { fragen(f, noch.id); return; }
    var max = 0, beste = [];
    liste.forEach(function (it) { var n = st[it.id] || 0; if (n > max) { max = n; beste = [it.id]; } else if (n === max && n > 0) beste.push(it.id); });
    if (!max) { tafelMeldung(f, 'Noch keine Hand gezählt. Tippt für jede Hand auf Plus.'); return; }
    if (beste.length > 1) {
      var namen = beste.map(function (id) { return I.item(id).name; }), letzter = namen.pop();
      tafelMeldung(f, T('Gleichstand: ' + namen.join(', ') + ' und ' + letzter + ' haben je ' + max + (max === 1 ? ' Hand' : ' Hände') + '. Stimmt noch einmal ab.',
        'Gleichstand! Gleich viele Hände. Stimmt noch einmal ab.'), beste);
      return;
    }
    setzen(f, beste[0], verlierer(f, beste[0]));
  }
  function direktSetzen(id, f, start) {
    var it = I.item(id);
    if (!it) return false;
    if (it.feld !== f) { melden(it.name + ' passt ins Feld ' + feld(it.feld).name + '.'); feldLeuchten(it.feld); return false; }
    setzen(f, id, verlierer(f, id), start);
    var st = plan.stimmen[f] || {}, mehr = Object.keys(st).filter(function (x) { return st[x] > (st[id] || 0); })[0];
    if (mehr) tafelMeldung(f, T(I.item(mehr).name + ' hat mehr Hände. Ihr könnt neu abstimmen.', I.item(mehr).name + ' hat mehr Hände.'), null, true);
    return true;
  }
  function feldLeuchten(f) {
    var b = $('.bb-feld[data-feld="' + f + '"]');
    if (!b) return;
    b.classList.remove('bb-feld--neu'); void b.offsetWidth; b.classList.add('bb-feld--neu');
  }
  function nachAenderung(neueMitte) { mitteNeu = neueMitte || ''; speichern(); zeichnen(); kiAnzeigen(); }

  // ------------------------------------------------------------ Reiter und Schublade
  function reiterWaehlen(id, fokus) {
    if (feld(plan.aktiv) && plan.aktiv !== id) tafelMeldung(plan.aktiv);
    plan.aktiv = id; teilWaehlen(feld(id) ? id : '');
    $$('[data-reiter]').forEach(function (r) {
      var an = r.getAttribute('data-reiter') === id;
      r.setAttribute('aria-selected', an ? 'true' : 'false'); r.tabIndex = an ? 0 : -1;
      if (an && fokus) r.focus();
    });
    $$('[data-tafel]').forEach(function (t) { t.hidden = t.getAttribute('data-tafel') !== id; });
    speichern();
  }
  /** Ring und Knöpfe der Werkzeugleiste gelten für das Fundstück in diesem Feld */
  function teilWaehlen(f) {
    if (f !== gewaehlt) { angetippt = false; if (teile) teile.serieEnde(); }
    gewaehlt = f;
    $$('.bb-feld').forEach(function (b) { b.classList.toggle('bb-feld--aktiv', b.getAttribute('data-feld') === f); });
    anzeigen();
  }
  /** Holt Bild oder Schublade ins Fenster, wenn sie nicht schon fast ganz zu sehen sind (am Handy liegen beide übereinander, am
   *  Tablet und am Computer nebeneinander oder auf einem Bildschirm). Sprung sofort, das Zielfeld leuchtet. */
  function unterkante() {
    var leiste = document.querySelector('.spielnav'), l = leiste && leiste.getBoundingClientRect();
    return l && l.width > window.innerWidth * 0.8 ? l.top : window.innerHeight;
  }
  function inBlick(ziel, block) {
    var r = ziel.getBoundingClientRect(), unten = unterkante();
    var zuSehen = Math.max(0, Math.min(r.bottom, unten) - Math.max(r.top, 0));
    if (zuSehen < Math.min(r.height, unten) * 0.9) ziel.scrollIntoView({ behavior: 'auto', block: r.height > unten ? 'start' : block });
  }
  /** Nach dem Antippen rollt die Seite nur so weit wie nötig: der Zähler ganz ins Fenster; ohne Zähler das Feld, falls es nicht zu sehen ist */
  function nachziehen(it, zaehlen) {
    if (!zaehlen) { var r = $('.bb-feld[data-feld="' + it.feld + '"]').getBoundingClientRect(); if (r.bottom < 40 || r.top > unterkante() - 40) schublade(false); return; }
    /* Computer: die Schublade rollt in sich, „Mehrheit einsetzen“ steht dort fest am unteren Rand; das Fundstück bleibt zu sehen */
    var lade = $('[data-schublade]');
    if (lade.scrollHeight > lade.clientHeight + 2 && /auto|scroll/.test(window.getComputedStyle(lade).overflowY)) {
      var lr = lade.getBoundingClientRect(), bild = $('[data-aufnehmen="' + it.id + '"]').getBoundingClientRect(), zeile = $('[data-kinder-zeile="' + it.feld + '"]').getBoundingClientRect();
      // Rollt an eine ganze Kante: Feldname oder Fundstücke stehen oben an, nie halb abgeschnitten (22.12.2026)
      // Reicht der Rollweg dafür nicht, wächst die Zeile mit der Zahl der Kinder unten um den Rest.
      var kz = $('[data-kinder-zeile="' + it.feld + '"]'), luft = parseFloat(kz.style.paddingBottom) || 0, weg = lade.scrollHeight - lade.clientHeight - lade.scrollTop;
      var soll = zeile.bottom - luft + 12 + $('[data-tafel="' + it.feld + '"] .bb-tafel-fuss').offsetHeight - lr.bottom;
      var name = $('[data-tafel="' + it.feld + '"] .bb-tafel-kopf').getBoundingClientRect().top - lr.top - 8, karte = bild.top - lr.top - 10;
      var ziel = soll > 0 || (name > 0 && name < 24) ? Math.max(0, soll <= name ? name : karte) : 0;
      if (ziel > weg) kz.style.paddingBottom = Math.ceil(luft + ziel - weg) + 'px';
      if (ziel) lade.scrollTop += ziel;
    }
    var unten = Math.max.apply(null, [$('.bb-kandidat[data-item="' + it.id + '"] .bb-kandidat-mehr'), $('[data-kinder-zeile="' + it.feld + '"]')].map(function (x) { return x.getBoundingClientRect().bottom; }));
    var kante = unterkante(), knopf = $('[data-einsetzen="' + it.feld + '"]').getBoundingClientRect().bottom, oben = $('[data-aufnehmen="' + it.id + '"]').getBoundingClientRect().top - 70;
    // Zähler immer ganz ins Fenster, „Mehrheit einsetzen“ dazu, solange das Fundstück dabei zu sehen bleibt
    var fuss = $('[data-tafel="' + it.feld + '"] .bb-tafel-fuss'); // steht der Fuß fest am unteren Rand, bleibt der Zähler darüber
    if (window.getComputedStyle(fuss).position === 'sticky') unten += fuss.offsetHeight - 4;
    var rest = Math.max(unten + 10 - kante, Math.min(knopf + 10 - kante, oben));
    if (rest > 0) window.scrollBy(0, rest);
  }
  function schublade(auf) { if (auf) inBlick($('[data-schublade]'), 'nearest'); else inBlick(rahmen, 'center'); }

  // ------------------------------------------------------------ Aufnehmen: Antippen und Ziehen
  function aufnehmen(id) {
    aufgenommen = aufgenommen === id ? null : id;
    $$('.bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--auf', k.getAttribute('data-item') === aufgenommen); });
    $$('[data-aufnehmen]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-aufnehmen') === aufgenommen ? 'true' : 'false'); });
    wurzel.classList.toggle('bb-hat-auf', !!aufgenommen);
    if (aufgenommen) { var fa = I.item(aufgenommen).feld; dran[fa] = dran[fa] || {}; dran[fa][aufgenommen] = true; }
    anzeigen();
    if (aufgenommen) {
      var it = I.item(aufgenommen);
      $$('.bb-feld').forEach(function (b) { b.classList.toggle('bb-feld--ziel', b.getAttribute('data-feld') === it.feld); });
      var zaehlen = kandidaten(it.feld).length > 1;
      melden(it.name + ' ist aufgenommen. ' + (zaehlen ? 'Zählt die Hände oder tippt auf das Feld ' : 'Tippt jetzt auf das Feld ') + feld(it.feld).name + '.');
      nachziehen(it, zaehlen);
    } else $$('.bb-feld').forEach(function (b) { b.classList.remove('bb-feld--ziel'); });
  }

  var ziehen = window.klasseSachsenZiehen(wurzel, {
    bild: function (id) { return 'bildbeitrag/items/' + bildVon(I.item(id)) + '.webp'; },
    feldVon: function (id) { return I.item(id).feld; },
    zeigen: function (ziel) {
      var r = ziel.getBoundingClientRect();
      if (r.top < 0 || r.bottom > unterkante()) rahmen.scrollIntoView({ behavior: 'auto', block: rahmen.offsetHeight > unterkante() ? 'start' : 'center' });
    },
    fallen: function (id, f, x, y) { if (aufgenommen) aufnehmen(null); direktSetzen(id, f, { left: x - 48, top: y - 48, width: 96, height: 96 }); },
    daneben: function (id) { melden('Lasst das Fundstück über dem leuchtenden Feld los.'); feldLeuchten(I.item(id).feld); },
  });

  // Gesetztes Fundstück im Bild bewegen: die Abstimmung bleibt, nur die Lage ändert sich
  teile = window.klasseSachsenTeile(wurzel, {
    plan: function () { return plan; }, bilder: function () { return bilder; }, frei: function () { return !aufgenommen; },
    merken: merken, verwerfen: function () { if (zurueck.length) plan = JSON.parse(zurueck.pop()); nachAenderung(); },
    lage: feldLage, fertig: function () { nachAenderung(); }, melden: melden,
    waehlen: function (f) { if (gewaehlt !== f) { if (plan.aktiv === 'gestalten') teilWaehlen(f); else reiterWaehlen(f); } antippen(); },
  });

  // ------------------------------------------------------------ Ereignisse
  wurzel.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('[data-aufnehmen]'))) {
      if (ziehen.eben()) return;
      aufnehmen(b.getAttribute('data-aufnehmen')); return;
    }
    if ((b = t.closest('.bb-feld'))) {
      var f = b.getAttribute('data-feld');
      if (f === 'minderheit') { melden(document.querySelector('[data-minderheit-zeile]').textContent.trim()); return; }
      if (aufgenommen) { var id = aufgenommen; aufnehmen(null); direktSetzen(id, f); return; }
      if (teile.eben()) return;
      // Fundstück antippen: es ist gewählt, die Seite bleibt stehen; ein leeres Feld führt zu seinen Fundstücken
      if (plan.felder[f]) {
        if (plan.aktiv === 'gestalten') teilWaehlen(f); else reiterWaehlen(f);
        antippen(); melden(I.item(plan.felder[f].id).name + ' ist gewählt. Schiebt es oder tippt auf eine freie Stelle im Bild.'); return;
      }
      reiterWaehlen(f); schublade(true); return;
    }
    // Kleiner, Größer, Drehen liegen am Fundstück im Bild: vor dem Antippen einer freien Stelle prüfen
    if ((b = t.closest('[data-teil]'))) { teile.knopf(gewaehlt, b.getAttribute('data-teil')); return; }
    if (t.closest('[data-teil-leiste]')) return;
    if (t.closest('.bb-leinwand')) { if (angetippt && !aufgenommen && !teile.eben() && plan.felder[gewaehlt]) teile.hierhin(gewaehlt, ev); return; }
    if ((b = t.closest('[data-weiter]'))) { var ziel = naechstesOffen(b.getAttribute('data-weiter')); if (ziel) { reiterWaehlen(ziel.id); var oben = $('[data-tafel="' + ziel.id + '"]').getBoundingClientRect().top - 8; if (oben < 0) window.scrollBy(0, oben); /* Frage und Fundstücke des neuen Felds von oben */ naechsterKnopf($('[data-tafel="' + ziel.id + '"] [data-hauptaktion]') || $('[data-reiter="' + ziel.id + '"]'), true); feldLeuchten(ziel.id); melden(T('Jetzt das Feld ', 'Jetzt: ') + ziel.name + '.'); } return; }
    if ((b = t.closest('[data-hand]'))) {
      var it = b.getAttribute('data-hand-item'), fe = I.item(it).feld;
      tafelMeldung(fe);
      var schritt = Number(b.getAttribute('data-hand'));
      if (schritt > 0 && gezaehlt(fe) >= kinder) {
        tafelMeldung(fe, T('Alle ' + kinder + ' Hände sind gezählt. Nehmt zuerst eine Hand weg oder ändert die Zahl der ' + (FAMILIE ? 'Personen.' : 'Kinder.'), 'Alle ' + kinder + ' Hände sind gezählt. Nehmt erst eine weg.')); return;
      }
      plan.stimmen[fe] = plan.stimmen[fe] || {};
      plan.stimmen[fe][it] = Math.max(0, (plan.stimmen[fe][it] || 0) + schritt);
      haendeZeigen(it, plan.stimmen[fe][it]);
      speichern(); anzeigen(); if (aufgenommen === it) nachziehen(I.item(it), true); return;
    }
    if ((b = t.closest('[data-kinder]'))) { kinderAendern(Number(b.getAttribute('data-kinder'))); return; }
    if ((b = t.closest('[data-einsetzen]'))) { einsetzen(b.getAttribute('data-einsetzen')); return; }
    if ((b = t.closest('[data-reiter]'))) { reiterWaehlen(b.getAttribute('data-reiter')); return; }
    if ((b = t.closest('[data-aktion]'))) aktion(b.getAttribute('data-aktion'));
  });

  wurzel.addEventListener('keydown', function (ev) {
    var r = ev.target.closest('[data-reiter]');
    if (r && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End')) {
      var alle = $$('[data-reiter]'), i = alle.indexOf(r);
      i = ev.key === 'Home' ? 0 : ev.key === 'End' ? alle.length - 1 : (i + (ev.key === 'ArrowRight' ? 1 : -1) + alle.length) % alle.length;
      reiterWaehlen(alle[i].getAttribute('data-reiter'), true); ev.preventDefault();
    }
    if (ev.key === 'Escape' && (ziehen.abbrechen() || teile.abbrechen())) { melden('Abgelegt.'); return; }
    if (ev.key === 'Escape' && aufgenommen) { aufnehmen(null); melden('Abgelegt.'); }
  });

  wurzel.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.matches('[data-wende]')) {
      merken();
      var id = t.getAttribute('data-wende'); plan.seiten[id] = t.value;
      I.felder.forEach(function (f) { var e = plan.felder[f.id]; if (e && e.id === id) e.seite = t.value; });
      var img = $('.bb-kandidat[data-item="' + id + '"] img'); if (img) img.src = 'bildbeitrag/items/' + bildVon(I.item(id)) + '.webp';
      var satz = $('[data-wende-satz="' + id + '"]'), seite = wendeSeite(I.item(id), t.value); if (satz) satz.textContent = wendeSatz(I.item(id), t.value);
      nachAenderung(); melden(seite.name + ': ' + wendeSatz(I.item(id), t.value)); return;
    }
    if (t.name === 'vorlage' || t.name === 'anordnung' || t.name === 'stimmung') {
      merken();
      // Verschobenes gehört zu seiner Form: die neue Form beginnt geordnet, beim Zurückwechseln liegt alles wieder, wie es war
      var alt = plan.vorlage + ' ' + plan.anordnung; plan[t.name] = t.value; var neu = plan.vorlage + ' ' + plan.anordnung;
      if (neu !== alt) { plan.formen = plan.formen || {}; plan.formen[alt] = plan.lagen || {}; plan.lagen = plan.formen[neu] || {}; delete plan.formen[neu]; }
      nachAenderung();
    }
    if (t.name === 'groesse') { zurueck.push(t.getAttribute('data-vorher') || JSON.stringify(plan)); vor = []; speichern(); anzeigen(); }
  });
  var groesse = $('#bb-groesse');
  groesse.addEventListener('pointerdown', function () { groesse.setAttribute('data-vorher', JSON.stringify(plan)); });
  groesse.addEventListener('keydown', function () { if (!groesse.getAttribute('data-vorher')) groesse.setAttribute('data-vorher', JSON.stringify(plan)); });
  groesse.addEventListener('input', function () {
    plan.groesse = Number(groesse.value);
    groesse.setAttribute('aria-valuetext', plan.groesse + ' Prozent');
    C.zeichnen(ctx, canvas.width, plan, bilder, { editor: true });
  });
  groesse.addEventListener('change', function () { groesse.removeAttribute('data-vorher'); });

  function aktion(a) {
    if (a === 'rueckgaengig' && zurueck.length) { vor.push(JSON.stringify(plan)); plan = JSON.parse(zurueck.pop()); wiederherstellen('Rückgängig gemacht.'); }
    else if (a === 'wiederholen' && vor.length) { zurueck.push(JSON.stringify(plan)); plan = JSON.parse(vor.pop()); wiederherstellen('Wiederholt.'); }
    else if (a === 'leeren') document.getElementById('bb-leeren-dialog').showModal();
  }
  function wiederherstellen(text) { teile.serieEnde(); var war = gewaehlt; reglerSetzen(); listenBauen(); nachAenderung(); reiterWaehlen(plan.aktiv || 'macht'); if (plan.felder[war]) { teilWaehlen(war); antippen(); } werkzeugFrei(); melden(text); }
  function reglerSetzen() {
    ['vorlage', 'anordnung', 'stimmung'].forEach(function (n) { var r = $('input[name="' + n + '"][value="' + plan[n] + '"]'); if (r) r.checked = true; });
    groesse.value = plan.groesse; groesse.setAttribute('aria-valuetext', plan.groesse + ' Prozent');
  }

  function leerMachen() {
    merken(); dran = {}; plan.felder = {}; plan.stimmen = {}; plan.minderheit = null; plan.lagen = {}; plan.formen = {};
    listenBauen(); nachAenderung(); reiterWaehlen('macht'); melden('Das Bild ist leer. Mit Rückgängig holt ihr es zurück.');
  }
  var leeren = document.getElementById('bb-leeren-dialog');
  leeren.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-dialog-zu]') || ev.target === leeren) leeren.close();
    if (ev.target.closest('[data-leeren-ja]')) { leeren.close(); leerMachen(); }
  });
  // ------------------------------------------------------------ KI-Bild (Zusatzmodul Option 1)
  // Demo ohne Dienstaufruf: Bausteine statt Freitext, Hinweis vor dem Erzeugen, Vermerk „KI-erzeugt“, Rückfall auf die Collage.
  var kiDialog = document.getElementById('bb-ki-dialog'), kiMarke = $('[data-ki-marke]'), kiZeile = $('[data-ki-zeile]');
  var kiAusfallText = $('[data-ki-ausfall-text]'), kiOeffnen = $('[data-ki-oeffnen]');
  function kiAnzeigen() {
    if (!kiMarke) return;
    var an = !!plan.ki;
    kiMarke.hidden = !an; kiZeile.hidden = !an; abgabeZeigen();
    $('.bb-leinwand', wurzel).setAttribute('data-ki', an ? plan.ki.stil + ' ' + plan.ki.licht : '');
  }
  // Der Knopf „Option 1 ansehen“ steht nur in der Demo-Schublade im Kopf (nie im Produktbild); sie schließt, wenn der KI-Dialog aufgeht
  var demoSchublade = kiOeffnen.closest('details');
  kiOeffnen.addEventListener('click', function () {
    if (demoSchublade) demoSchublade.open = false;
    if (!C.vollstaendig(plan)) { melden('Füllt zuerst alle 6 Felder. Die KI malt aus euren Fundstücken.'); kiZeile.hidden = true; }
    kiAusfallText.hidden = true; kiDialog.showModal();
  });
  // Das Öffnen aus der Schublade heraus: der Fokus geht danach zum Bild oder zurück auf den Griff der Schublade, nie auf einen verdeckten Knopf
  function demoGriff() { var s = demoSchublade && $('summary', demoSchublade); if (s) s.focus(); }
  kiDialog.addEventListener('close', demoGriff);
  kiDialog.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-dialog-zu]') || ev.target === kiDialog) { kiDialog.close(); return; }
    if (!ev.target.closest('[data-ki-erzeugen]')) return;
    if (!C.vollstaendig(plan)) { kiAusfallText.hidden = false; kiAusfallText.innerHTML = T('<b>Noch nicht möglich.</b> Füllt zuerst alle 6 Felder, dann malt die KI aus euren Fundstücken.', '<b>Noch nicht möglich.</b> Füllt erst alle 6 Felder.'); return; }
    if ($('[data-ki-ausfall]', kiDialog).checked) {
      kiAusfallText.innerHTML = T('<b>Der KI-Dienst antwortet nicht.</b> Kein Problem: Ihr arbeitet mit eurer Collage weiter und könnt sie abgeben.', '<b>Die KI antwortet nicht.</b> Kein Problem: Macht mit eurer Collage weiter.');
      kiAusfallText.hidden = false; plan.ki = null; speichern(); kiAnzeigen(); return;
    }
    var wert = function (n) { var r = $('input[name="' + n + '"]:checked', kiDialog); return r ? r.value : ''; };
    plan.ki = { stil: wert('ki-stil'), licht: wert('ki-licht'), zeitpunkt: new Date().toISOString() };
    speichern(); kiAnzeigen(); kiDialog.close(); inBlick(rahmen, 'center'); melden('KI-Bild fertig. Es trägt den Vermerk KI-erzeugt.');
  });
  $('[data-ki-zurueck]').addEventListener('click', function () { plan.ki = null; speichern(); kiAnzeigen(); melden('Wieder eure Collage.'); demoGriff(); });
  kiAnzeigen();

  var beispielLeer = $('[data-beispiel-leer]');
  if (beispielLeer) beispielLeer.addEventListener('click', function () {
    var schublade = beispielLeer.closest('details'); if (schublade) schublade.open = false;
    leerMachen();
    var t = $('.bb-werkzeug .bb-werkzeug-knopf:not(:disabled)', wurzel); if (t) t.focus();
  });

  // Werkzeugleiste nach APG: ein Tab-Halt, Pfeiltasten, Pos1 und Ende wandern zwischen den bedienbaren Knöpfen (A11Y-043)
  function werkzeugReihe(ziel) {
    var alle = $$('.bb-werkzeug .bb-werkzeug-knopf', wurzel), frei = alle.filter(function (b) { return !b.disabled; });
    if (!frei.length) return frei;
    if (frei.indexOf(ziel) < 0) ziel = frei.filter(function (b) { return b.tabIndex === 0; })[0] || frei[0];
    alle.forEach(function (b) { b.tabIndex = b === ziel ? 0 : -1; });
    return frei;
  }
  var werkzeug = $('.bb-werkzeug', wurzel);
  /* Schild am gesetzten Fundstück (Zeigen oder Fokus): Escape blendet es aus, bis ein anderes Feld dran ist (WCAG 1.4.13) */
  var schildFeld = null;
  document.addEventListener('pointerover', function (ev) {
    var f = ev.target.closest ? ev.target.closest('.bb-feld') : null;
    if (f && f !== schildFeld) wurzel.removeAttribute('data-schild-weg');
    schildFeld = f;
  });
  document.addEventListener('focusin', function () { wurzel.removeAttribute('data-schild-weg'); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') wurzel.setAttribute('data-schild-weg', ''); });
  werkzeug.addEventListener('focusin', function (ev) { werkzeugReihe(ev.target.closest('.bb-werkzeug-knopf')); });
  werkzeug.addEventListener('keydown', function (ev) {
    var frei = werkzeugReihe(), i = frei.indexOf(document.activeElement), n = frei.length, z = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') z = (i + 1) % n;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') z = (i - 1 + n) % n;
    else if (ev.key === 'Home') z = 0;
    else if (ev.key === 'End') z = n - 1;
    if (z < 0 || i < 0) return;
    ev.preventDefault(); werkzeugReihe(frei[z]); frei[z].focus();
  });

  // Freigegebenes Bild geändert: erst fragen, denn mit dem neuen Bild fängt die Freigabe von vorn an
  var neuDialog = document.createElement('dialog'), neuBestaetigt = false;
  neuDialog.className = 'bb-dialog bb-frage'; neuDialog.setAttribute('aria-labelledby', 'bb-neu-titel'); neuDialog.setAttribute('aria-describedby', 'bb-neu-text');
  neuDialog.innerHTML = '<div class="bb-dialog-innen"><h2 id="bb-neu-titel">Neues Bild abgeben?</h2><p id="bb-neu-text">Euer Bild ist schon freigegeben. Wenn ihr es ändert, '
    + (FAMILIE ? 'müsst ihr es noch einmal freigeben.' : 'muss eure Lehrkraft es noch einmal freigeben.') + '</p>'
    + '<div class="bb-dialog-knoepfe"><button type="button" class="neben" data-dialog-zu>Abbrechen</button><button type="button" class="haupt" data-neu-ja>Neues Bild abgeben</button></div></div>';
  leeren.parentNode.insertBefore(neuDialog, leeren.nextSibling);
  neuDialog.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-dialog-zu]') || ev.target === neuDialog) neuDialog.close();
    if (ev.target.closest('[data-neu-ja]')) { neuDialog.close(); neuBestaetigt = true; $('[data-fertig]').click(); neuBestaetigt = false; }
  });
  window.addEventListener('pageshow', function () { gehtGerade = false; abgabeZeigen(); });
  $('[data-fertig]').addEventListener('click', function (ev) {
    if (gehtGerade) { ev.preventDefault(); return; }
    var schon = abgegeben();
    if (schon && schon.gleich) return; // unverändert: nur ansehen, Abgabe und Freigabe bleiben
    // Abgeben erst nach der finalen Quest; die Werkstatt ist dann ohnehin verdeckt, das hier hält auch Tastatur und Skripte auf
    var finale = window.klasseSachsenFinale && window.klasseSachsenFinale.stand();
    if (!finale || !finale.geschafft) {
      ev.preventDefault();
      melden('Erst alle Stationen der Albrechtsburg spielen.' + (finale && finale.offen.length ? (finale.offen.length > 1 ? ' Es fehlen noch ' : ' Es fehlt noch ') + finale.offen.map(function (s) { return s.name; }).join(', ') + '.' : ''));
      return;
    }
    if (!C.vollstaendig(plan)) {
      ev.preventDefault();
      var leere = I.felder.filter(function (f) { return !plan.felder[f.id]; }), erstes = leere[0];
      reiterWaehlen(erstes.id); schublade(true); feldLeuchten(erstes.id);
      melden('Füllt zuerst alle 6 Felder. ' + (leere.length > 1 ? 'Es fehlen noch ' : 'Es fehlt noch ') + leere.map(function (f) { return f.name; }).join(', ') + '.');
      return;
    }
    if (schon && schon.frei && !neuBestaetigt) { ev.preventDefault(); neuDialog.showModal(); return; }
    var kennung = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : 'b-' + Date.now().toString(36);
    try {
      window.localStorage.setItem(BEITRAG, JSON.stringify({ v: 1, kennung: kennung, zeitpunkt: new Date().toISOString(), bauplan: plan, zustand: 'wartet' }));
      window.localStorage.removeItem('klassesachsen-beitrag-lehrkraft'); // die Kopie bei der Lehrkraft zeigt nur Freigegebenes
    } catch (fehler) { melden('Speichern geht gerade nicht. Die Lehrkraft sieht trotzdem euer Bild.'); }
    klang('fertig');
    if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; // neuer Tab: wie gewohnt
    // kurzer Moment für Glanz und Klang, dann öffnet sich die Freigabe
    var ziel = this.href; ev.preventDefault(); gehtGerade = true; feiern();
    window.setTimeout(function () { window.location.href = ziel; }, 700);
  });

  // Neu aufbauen nur, wenn wirklich ein Fundstück dazukam (der Spielstand meldet auch andere Änderungen)
  window.addEventListener('sammlung-geaendert', function () { if (sammlungSchluessel() === sammlungStand) return; listenBauen(); zeichnen(); });
  document.addEventListener('einstellungen-geaendert', function () { C.zeichnen(ctx, canvas.width, plan, bilder, { editor: true }); });
  window.addEventListener('resize', leisteZeigen);

  if (FAMILIE) $$('.bb-kinder').forEach(function (z) { // Familie: Personen statt Kinder
    z.setAttribute('aria-label', 'Wie viele Personen stimmen ab?'); $('[data-kinder-wort]', z).textContent = 'Personen';
    $('[data-kinder="-1"]', z).setAttribute('aria-label', 'Eine Person weniger'); $('[data-kinder="1"]', z).setAttribute('aria-label', 'Eine Person mehr');
  });
  reglerSetzen(); listenBauen(); reiterWaehlen(plan.aktiv || 'macht'); zeichnen();
})();

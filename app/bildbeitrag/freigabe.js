/* klasseSachsen · Freigabe (L02/A18): Zustände wartet / freigegeben / zurück, Lehrkraft-Code am Gerät der Gruppe,
   Selbstfreigabe für Familien, Herunterladen (PNG 2048 × 2048, WebP-Vorschau 1024, Angaben als JSON), Galeriewand.
   Kein Name in Bild, Datei oder Angaben. Erzeugung regelbasiert im Browser (Regel „item-collage-1“), keine generative KI. */
(function () {
  'use strict';
  var I = window.klasseSachsenItems, C = window.klasseSachsenCollage, A = window.klasseSachsenAntworten;
  var wurzel = document.querySelector('[data-freigabe]');
  if (!I || !C || !A || !wurzel) return;
  var BEITRAG = 'klassesachsen-beitrag', CODE = '3815';
  var ZUSTAND = { wartet: 'Wartet auf Freigabe der Lehrkraft', freigegeben: 'Freigegeben. In der App geht euer Bild jetzt an die Ausstellung.', zurueck: 'Zurückgegeben an die Gruppe', geloescht: 'Von der Lehrkraft gelöscht' };
  var TITEL = { wartet: 'Eure Lehrkraft gibt frei', freigegeben: 'Euer Bild ist freigegeben', zurueck: 'Euer Bild kam zurück', geloescht: 'Euer Bild wurde gelöscht' };
  // Familien geben ihr Bild selbst frei, ohne Lehrkraft und Code (spielwelt/spielstand.js gruppe.art)
  var FAMILIE = (function () { var st = window.klasseSachsenSpielstand, g = st && st.lesen().gruppe; return !!g && g.art === 'familie'; })();
  if (FAMILIE) { ZUSTAND.wartet = 'Wartet auf eure Freigabe'; TITEL.wartet = 'Gebt euer Bild frei'; }
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var beitrag = lesen(), bilder = {};

  function lesen() {
    var b = null;
    try { b = JSON.parse(window.localStorage.getItem(BEITRAG) || 'null'); } catch (fehler) { b = null; }
    if (b && b.v === 1 && b.bauplan && C.vollstaendig(b.bauplan)) return b;
    // Die Lehrkraft hat das Bild gelöscht (stil/verwaltung-aktionen.js): kein Bild mehr da, nur der Weg zu einem neuen
    if (b && b.v === 1 && b.zustand === 'geloescht') return { v: 1, kennung: b.kennung, zeitpunkt: b.zeitpunkt, bauplan: I.beispielFertig, zustand: 'geloescht' };
    return { v: 1, kennung: 'beispiel-9f3c2a7e-5d41-4b8e-a0c6-3e7d12f4b981', zeitpunkt: '2026-12-16T10:42:00.000Z', bauplan: I.beispielFertig, zustand: 'wartet', beispiel: true };
  }
  function schreiben() {
    if (beitrag.beispiel) return true;
    try { window.localStorage.setItem(BEITRAG, JSON.stringify(beitrag)); return true; } catch (fehler) { return false; }
  }
  function melden(t) { var m = $('[data-meldung]'); if (m) { m.textContent = ''; window.setTimeout(function () { m.textContent = t; }, 30); } }
  // Datum relativ zum Tag am Gerät („heute“, „gestern“); das Beispielbild trägt immer „heute“
  function datum(iso) {
    if (beitrag.beispiel) return 'heute';
    var d = new Date(iso), h = new Date(), tag = 864e5;
    var diff = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / tag);
    if (diff === 0) return 'heute';
    if (diff === 1) return 'gestern';
    if (diff > 1 && diff < 7) return 'vor ' + diff + ' Tagen';
    return d.getDate() + '. ' + MONATE[d.getMonth()] + ' ' + d.getFullYear();
  }

  // ------------------------------------------------------------ Bild
  // Vermerk „KI-erzeugt“ im Bild, nur bei KI-Bild
  function kiVermerk(ctx, S) {
    if (!beitrag.bauplan.ki) return;
    var h = Math.round(S * 0.05), b = Math.round(S * 0.24), x = S - b - Math.round(S * 0.03), y = S - h - Math.round(S * 0.03);
    ctx.save(); ctx.fillStyle = 'rgba(20, 14, 8, .82)'; ctx.fillRect(x, y, b, h);
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(h * 0.55) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('KI-erzeugt', x + b / 2, y + h / 2); ctx.restore();
  }
  function leinwand(S, typ, qualitaet) {
    var c = document.createElement('canvas'); c.width = S; c.height = S;
    C.zeichnen(c.getContext('2d'), S, beitrag.bauplan, bilder, { editor: false }); kiVermerk(c.getContext('2d'), S);
    return new Promise(function (ok, fehl) { c.toBlob(function (b) { if (b) ok(b); else fehl(new Error('Bild nicht erzeugt')); }, typ, qualitaet); });
  }
  function bildZeigen() {
    var c = $('[data-werk-canvas]');
    C.zeichnen(c.getContext('2d'), c.width, beitrag.bauplan, bilder, { editor: false }); kiVermerk(c.getContext('2d'), c.width);
    c.hidden = false; $('[data-werk-bild]').hidden = true;
    c.setAttribute('role', 'img'); c.removeAttribute('aria-hidden');
    c.setAttribute('aria-label', 'Euer Bild für die Ausstellung: ' + beschreibung());
    return leinwand(640, 'image/webp', 0.86).then(function (b) {
      var w = $('[data-wand-bild]'); if (w) w.src = URL.createObjectURL(b);
    });
  }
  function beschreibung() {
    var p = beitrag.bauplan, form = { wappen: 'Wappen', burgfenster: 'Burgfenster', teller: 'Teller' }[p.vorlage];
    var teile = I.felder.map(function (f) { var e = p.felder[f.id], it = I.item(e.id); return f.name + ' ' + it.name; });
    var m = C.minderheit(p), mi = m && I.item(m.id);
    return form + ' mit sechs Feldern: ' + teile.join(', ') + (mi ? '. In der Mitte: ' + mi.name : '') + '.';
  }

  // ------------------------------------------------------------ Angaben (ohne Namen)
  function angaben() {
    var p = beitrag.bauplan, m = C.minderheit(p);
    var it = function (e) { var x = I.item(e.id); return { id: e.id, name: x.name, seite: e.seite || null, ort: I.orte[x.ort].name }; };
    return {
      kennung: beitrag.kennung, zeitpunkt: beitrag.zeitpunkt, art: p.ki ? 'KI-Bild (Vorschau ohne Dienstaufruf)' : 'Item-Collage', kennzeichnung: p.ki ? 'KI-erzeugt' : null,
      erzeugung: p.ki ? { verfahren: 'KI-Bild aus Bausteinen ohne Freitext', bausteine: { malweise: p.ki.stil, licht: p.ki.licht }, generativeKI: true, rueckfall: 'Item-Collage' } : { regel: C.REGEL, verfahren: 'regelbasiert im Browser aus Fundstück-Bildern', generativeKI: false },
      vorlage: p.vorlage, anordnung: p.anordnung, groesse: p.groesse, farbstimmung: p.stimmung,
      items: I.felder.map(function (f) { var e = p.felder[f.id]; return Object.assign({ feld: f.id, stimmen: e.stimmen || 0 }, it(e)); }),
      minderheit: m ? Object.assign({ stimmen: m.stimmen }, it(m)) : null,
      freigabe: { zustand: beitrag.zustand, zeitpunkt: beitrag.freigabe ? beitrag.freigabe.zeitpunkt : null, durch: beitrag.freigabe ? beitrag.freigabe.durch : null },
      bauplan: p,
    };
  }

  // PNG-Textfelder (tEXt) nach dem IHDR-Block: Art und Kennung maschinenlesbar in der Bilddatei.
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(bytes) { var c = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function textBlock(schluessel, wert) {
    var daten = new TextEncoder().encode(schluessel + '\u0000' + wert), typ = new TextEncoder().encode('tEXt');
    var aus = new Uint8Array(12 + daten.length), dv = new DataView(aus.buffer);
    dv.setUint32(0, daten.length); aus.set(typ, 4); aus.set(daten, 8);
    var pruef = new Uint8Array(4 + daten.length); pruef.set(typ, 0); pruef.set(daten, 4);
    dv.setUint32(8 + daten.length, crc(pruef));
    return aus;
  }
  function pngMitText(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var roh = new Uint8Array(buf), nachIhdr = 8 + 25;
      var bloecke = [textBlock('Software', 'klasseSachsen ' + C.REGEL), textBlock('Description', (beitrag.bauplan.ki ? 'KI-erzeugt (Vorschau ohne Dienstaufruf), aus Bausteinen ohne Freitext.' : 'Item-Collage, regelbasiert, keine generative KI.') + ' Kennung ' + beitrag.kennung)];
      var laenge = bloecke.reduce(function (s, b) { return s + b.length; }, 0), aus = new Uint8Array(roh.length + laenge), pos = nachIhdr;
      aus.set(roh.subarray(0, nachIhdr), 0);
      bloecke.forEach(function (b) { aus.set(b, pos); pos += b.length; });
      aus.set(roh.subarray(nachIhdr), pos);
      return new Blob([aus], { type: 'image/png' });
    });
  }

  var datei = {
    png: function () { return leinwand(2048, 'image/png').then(pngMitText); },
    webp: function () { return leinwand(1024, 'image/webp', 0.88); },
    json: function () { return Promise.resolve(new Blob([JSON.stringify(angaben(), null, 2)], { type: 'application/json' })); },
  };
  function laden(art) {
    var name = 'klassesachsen-bild-' + beitrag.kennung.slice(-8) + (art === 'json' ? '-angaben.json' : art === 'webp' ? '-vorschau.webp' : '.png');
    return datei[art]().then(function (blob) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      melden('Gespeichert: ' + name + '.');
    }, function () { melden('Das Speichern hat nicht geklappt. Tippt noch einmal.'); });
  }

  // ------------------------------------------------------------ Zustände
  function zustandZeigen() {
    var z = beitrag.zustand;
    wurzel.setAttribute('data-zustand', z);
    $('[data-zustand-text]').textContent = ZUSTAND[z];
    var kasten = z === 'geloescht' ? 'zurueck' : z; // gelöscht: derselbe Kasten mit „Bild ändern“, nur andere Sätze
    $$('[data-nur-zustand]').forEach(function (el) { el.hidden = el.getAttribute('data-nur-zustand') !== kasten; });
    $('#titel').textContent = TITEL[z]; document.title = TITEL[z] + ' · klasseSachsen';
    if (FAMILIE) familieZeigen(); else $('.bb-familie').hidden = true; // Eine Schulklasse gibt ihr Bild nie selbst frei (Kindersicht 22.12.2026)
    uebertragungZeigen();
    if (z === 'zurueck') $('[data-hinweis-text]').textContent = beitrag.hinweis || '';
    if (z === 'geloescht') {
      $('.bb-werk').hidden = true; $('[data-galerie]').hidden = true; wurzel.nextElementSibling.hidden = true;
      $('[data-nur-zustand="zurueck"] .bb-ergebnis-satz').textContent = 'Es hängt nicht mehr in der Ausstellung.';
      $('[data-hinweis-text]').textContent = 'Eure Fundstücke sind noch da. Ändert euer Bild und gebt es noch einmal ab.';
    }
    $$('[data-werk-datum], [data-wand-datum]').forEach(function (el) { el.textContent = datum(beitrag.zeitpunkt); });
    // Prüfliste (kein Name, kein Gesicht, kein Text) nur beim KI-Bild der Option 1; die Collage aus festen Fundstücken wird angesehen und freigegeben
    var ki = !!beitrag.bauplan.ki;
    $$('[data-nur-ki]').forEach(function (el) { el.hidden = !ki; });
    $$('[data-nur-collage]').forEach(function (el) { el.hidden = ki; });
    var w = $('[data-wand-unser]'); if (w) w.setAttribute('data-zustand', z);
  }
  /** Familie: nur der eigene Weg, Code und Prüfung der Lehrkraft entfallen */
  function familieZeigen() {
    wurzel.setAttribute('data-familie', '');
    $('.bb-fuer-gruppe').hidden = true; $('[data-freigabe-form]').hidden = true;
    $('.bb-familie').open = true; $('[data-familie-satz]').textContent = 'Seht euch euer Bild noch einmal an. Gebt es frei, dann hängt es ohne Namen in der Ausstellung.';
    var k = $('[data-selbst]'); k.classList.remove('neben'); k.classList.add('haupt'); k.setAttribute('data-hauptaktion', ''); k.lastChild.textContent = 'Bild freigeben';
  }
  // ------------------------------------------------------------ Übertragung (A22)
  // Ohne Netz wartet die Freigabe auf dem Gerät; „Jetzt übertragen“ oder das nächste Netz schickt sie. Jede Freigabe trägt
  // ihre Kennung, so zählt der Server sie bei einer Wiederholung nur einmal. Hier ohne Server: das Gerät merkt sich den Zeitpunkt.
  function uhrzeit(iso) { var d = new Date(iso); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' Uhr'; }
  function uebertragungZeigen() {
    var feld = $('[data-uebertragung]'); if (!feld) return;
    var u = beitrag.uebertragung || {}, wartet = beitrag.zustand === 'freigegeben' && !!u.wartet;
    var liste = $('[data-warte-liste]'), knopf = $('[data-jetzt-uebertragen]'), text = $('[data-uebertragung-text]');
    feld.setAttribute('data-wartet', wartet ? 'ja' : 'nein');
    if (beitrag.zustand === 'freigegeben') $('[data-zustand-text]').textContent = wartet ? 'Freigegeben. Es geht an die Ausstellung, sobald das Tablet Netz hat.' : ZUSTAND.freigegeben;
    // Freigegeben steht schon in der Überschrift; die Zustandszeile bleibt nur, solange das Bild auf Netz wartet
    $('[data-zustand-anzeige]').hidden = beitrag.zustand === 'freigegeben' && !wartet;
    text.textContent = wartet ? 'Wartet auf Netz: 1 Ergebnis ist auf dem Tablet gespeichert.'
      // Demonstrator ohne Server (Durchlauf 17.12.2026b, D5): ehrlich sagen, dass nichts übertragen wird; den ersten Teil sagt der Satz darüber
      : 'In dieser Vorschau bleibt das Bild auf dem Gerät.';
    liste.hidden = !wartet; knopf.hidden = !wartet;
    liste.innerHTML = wartet ? '<li><b>Bild „Unser Bild von Sachsen“</b> · freigegeben um ' + uhrzeit(beitrag.freigabe ? beitrag.freigabe.zeitpunkt : beitrag.zeitpunkt) + '</li>' : '';
  }
  function uebertragen(vonHand) {
    var u = beitrag.uebertragung || {};
    if (!u.wartet) return;
    if (navigator.onLine === false) {
      if (vonHand) melden('Noch kein Netz. Das Bild geht von selbst raus, sobald das Tablet Netz hat.');
      return;
    }
    beitrag.uebertragung = { wartet: false, zeitpunkt: new Date().toISOString(), kennung: beitrag.kennung };
    schreiben();
    uebertragungZeigen();
    melden('In der App würde das Bild jetzt an die Ausstellung übertragen.');
  }

  // Lehrkraft-Liste „Bildbeiträge“ (Durchlauf 17.12.2026b, Schritt 9): das freigegebene Bild als kleine Vorschau auf dem Gerät
  function fuerLehrkraft() {
    // Ohne Umweg über Promise und FileReader: sonst fehlte die Vorschau, wenn die Gruppe gleich nach der Freigabe weitertippt (22.12.2026)
    var c = document.createElement('canvas'), st = window.klasseSachsenSpielstand, g = st && st.lesen ? (st.lesen().gruppe || {}) : {};
    c.width = 640; c.height = 640;
    C.zeichnen(c.getContext('2d'), 640, beitrag.bauplan, bilder, { editor: false }); kiVermerk(c.getContext('2d'), 640);
    try { window.localStorage.setItem('klassesachsen-beitrag-lehrkraft', JSON.stringify({ kennung: beitrag.kennung, bild: c.toDataURL('image/webp', 0.82), team: g.name || '', zeit: new Date().toISOString() })); }
    catch (fehler) { melden('Die Vorschau für die Lehrkraft ließ sich nicht speichern.'); }
  }
  function wechseln(z, extra, text) {
    beitrag.zustand = z; Object.assign(beitrag, extra || {});
    if (z === 'freigegeben') beitrag.uebertragung = navigator.onLine === false ? { wartet: true } : { wartet: false, zeitpunkt: new Date().toISOString(), kennung: beitrag.kennung };
    var ok = schreiben();
    if (z === 'freigegeben') fuerLehrkraft(); else { try { window.localStorage.removeItem('klassesachsen-beitrag-lehrkraft'); } catch (fehler) { ok = false; } }
    zustandZeigen();
    melden(text + (ok ? '' : ' Speichern geht gerade nicht.'));
    // Höhepunkt: Überschrift im Fokus, Bild im Fenster; bei der Freigabe hängt sich das Bild einmal kurz ein (Bewegung nur im CSS,
    // bei reduzierter Bewegung steht es sofort). Am Computer steht beides schon im Fenster, dort wird nicht gescrollt.
    wurzel.removeAttribute('data-gerade-da'); void wurzel.offsetWidth;
    wurzel.toggleAttribute('data-gerade-frei', z === 'freigegeben');
    if (z === 'freigegeben' && window.klasseSachsenKlang) window.klasseSachsenKlang.ton('fertig');
    var titel = $('#titel'), stueck = $('.bb-bilderrahmen');
    titel.setAttribute('tabindex', '-1'); titel.focus({ preventScroll: true });
    var r = stueck.getBoundingClientRect(), t = titel.getBoundingClientRect();
    if (r.top < 0 || t.top < 0 || Math.max(r.bottom, t.bottom) > window.innerHeight) stueck.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  function pruefen(mitCode) {
    var haken = $$('input[name="pruef"]').filter(function (h) { return !h.closest('[hidden]'); }), fehler = $('[data-code-fehler]'), feld = $('#freigabe-code');
    var alle = haken.every(function (h) { return h.checked; });
    fehler.hidden = true; feld.removeAttribute('aria-invalid');
    if (!alle) { zeigeFehler(fehler, 'Bitte haken Sie alle drei Punkte ab.'); haken.filter(function (h) { return !h.checked; })[0].focus(); return false; }
    if (mitCode && feld.value.trim() !== CODE) { feld.setAttribute('aria-invalid', 'true'); zeigeFehler(fehler, feld.value.trim() ? 'Der Code stimmt nicht. Bitte tippen Sie ihn noch einmal ein.' : 'Bitte tippen Sie zuerst Ihren Freigabe-Code ein.'); feld.focus(); return false; }
    return true;
  }
  function zeigeFehler(el, t) { el.textContent = t; el.hidden = false; melden(t); }

  $('[data-freigabe-form]').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (pruefen(true)) wechseln('freigegeben', { freigabe: { zeitpunkt: new Date().toISOString(), durch: 'lehrkraft' } }, 'Freigegeben.');
  });
  wurzel.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-zurueck-oeffnen')) {
      var fs = $('#bb-zurueck'), auf = fs.hidden; fs.hidden = !auf; b.setAttribute('aria-expanded', auf ? 'true' : 'false');
      if (auf) fs.querySelector('input').focus();
    } else if (b.hasAttribute('data-zurueckgeben')) {
      if (!pruefenCode()) return;
      var wahl = $('input[name="hinweis"]:checked'), eigen = $('#bb-hinweis-eigen').value.trim();
      wechseln('zurueck', { hinweis: (eigen || (wahl ? wahl.value : '')) + (eigen || !wahl ? '' : '.') }, 'Zurückgegeben.');
    } else if (b.hasAttribute('data-probecode')) {
      $('#freigabe-code').value = b.getAttribute('data-probecode'); $('[data-code-fehler]').hidden = true; $('#freigabe-code').removeAttribute('aria-invalid');
      melden('Code eingesetzt.'); $('[data-freigabe-form] [data-hauptaktion]').focus();
    } else if (b.hasAttribute('data-selbst')) {
      if (pruefen(false)) wechseln('freigegeben', { freigabe: { zeitpunkt: new Date().toISOString(), durch: 'familie' } }, 'Selbst freigegeben.');
    } else if (b.hasAttribute('data-jetzt-uebertragen')) uebertragen(true);
    else if (b.hasAttribute('data-laden')) laden(b.getAttribute('data-laden'));
  });
  // „In der Ausstellung ansehen“: zum eigenen Bild an der Wand, auch wenn die Wand seitlich weiterläuft (Handy)
  $('[data-zur-ausstellung]').addEventListener('click', function (ev) {
    ev.preventDefault();
    var kopf = $('#galerie-titel'), wand = $('[data-wand]'), unser = $('[data-wand-unser]');
    wand.scrollLeft += unser.getBoundingClientRect().left + unser.offsetWidth / 2 - wand.getBoundingClientRect().left - wand.clientWidth / 2;
    $('[data-galerie]').scrollIntoView({ behavior: 'auto', block: 'start' });
    kopf.focus({ preventScroll: true });
  });
  function pruefenCode() {
    var feld = $('#freigabe-code'), fehler = $('[data-code-fehler]');
    if (feld.value.trim() === CODE) return true;
    feld.setAttribute('aria-invalid', 'true'); zeigeFehler(fehler, 'Zum Zurückgeben brauchen Sie den Freigabe-Code.'); feld.focus();
    return false;
  }
  window.addEventListener('online', function () { zustandZeigen(); uebertragen(false); });
  window.addEventListener('offline', zustandZeigen);

  window.klasseSachsenFreigabe = { datei: datei, angaben: angaben };
  zustandZeigen();
  // gerade abgegeben: das Bild hängt sich in seinen Rahmen
  if (!beitrag.beispiel && beitrag.zustand === 'wartet' && Date.now() - new Date(beitrag.zeitpunkt).getTime() < 8000) wurzel.setAttribute('data-gerade-da', '');
  uebertragen(false);
  A.zeigen(beitrag.bauplan);
  var grund = A.mitteSatz(beitrag.bauplan);
  $('[data-werk-mitte]').textContent = grund; $('[data-werk-mitte-zeile]').hidden = !grund;
  if (!beitrag.beispiel) bildZeigen(); // eigenes Bild: Form sofort, nie zuerst das Beispielbild
  C.bilderLaden(beitrag.bauplan).then(function (b) { bilder = b; return bildZeigen(); }).catch(function () { melden('Das Bild lädt nicht. Ihr seht das gespeicherte Bild.'); });
})();

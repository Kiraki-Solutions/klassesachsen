/* klasseSachsen · Bildbeitrag (A17): Abstimmung je Feld, Ziehen oder Antippen, Regler, Rückgängig, Fertig.
   Zeichnen: bildbeitrag/collage-zeichnen.js (dieselbe Regel für Bild, Freigabe und Export).
   Speicher: localStorage „klassesachsen-collage“ (Bauplan), beim Abgeben „klassesachsen-beitrag“ {kennung, zeitpunkt, bauplan, zustand}. */
(function () {
  'use strict';
  var I = window.klasseSachsenItems, C = window.klasseSachsenCollage, A = window.klasseSachsenAntworten;
  var wurzel = document.querySelector('.bb-werkstatt');
  if (!I || !C || !A || !wurzel) return;
  var SPEICHER = 'klassesachsen-collage', BEITRAG = 'klassesachsen-beitrag';
  var HERZ = { wappen: 'In der Mitte', burgfenster: 'In der Rosette', teller: 'In der Mitte' };
  // Einfache Sprache: der Schalter lädt die Seite neu, darum reicht der Stand beim Laden
  var EINFACH = document.documentElement.getAttribute('data-einst-sprache') === 'einfach';
  var T = function (normal, einfach) { return EINFACH ? einfach : normal; };
  var $ = function (s, w) { return (w || document).querySelector(s); };
  var $$ = function (s, w) { return [].slice.call((w || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var feld = function (id) { return I.felder.filter(function (f) { return f.id === id; })[0]; };
  var canvas = $('.bb-canvas', wurzel), ctx = canvas.getContext('2d'), rahmen = $('.bb-rahmen', wurzel);
  var plan = laden(), zurueck = [], vor = [], aufgenommen = null, bilder = {};

  function laden() {
    try {
      var p = JSON.parse(window.localStorage.getItem(SPEICHER) || 'null');
      if (p && p.v === 1 && p.felder) return p;
    } catch (fehler) { meldenSpaeter('Gespeichertes Bild nicht lesbar. Ihr seht das Beispiel.'); }
    var b = JSON.parse(JSON.stringify(I.beispielBauplan)); b.beispiel = true; return b; // Beispiel sichtbar gekennzeichnet (UX-099)
  }
  function speichern() {
    try { window.localStorage.setItem(SPEICHER, JSON.stringify(plan)); } catch (fehler) { melden('Speichern geht gerade nicht. Euer Bild bleibt, bis ihr die Seite schließt.'); }
  }
  function meldenSpaeter(t) { window.setTimeout(function () { melden(t); }, 600); }
  function melden(t) { var m = $('[data-meldung]'); if (m) { m.textContent = ''; window.setTimeout(function () { m.textContent = t; }, 30); } }
  function merken() { zurueck.push(JSON.stringify(plan)); if (zurueck.length > 60) zurueck.shift(); vor = []; plan.beispiel = false; plan.ki = null; }

  // ------------------------------------------------------------ Zeichnen und Anzeige
  // Form und schon geladene Fundstücke stehen sofort da, fehlende Bilder kommen dazu (kein leeres Feld beim Öffnen am Handy)
  function malen() { C.zeichnen(ctx, canvas.width, plan, bilder, { editor: true }); }
  function dazu(b) { Object.keys(b).forEach(function (k) { bilder[k] = b[k]; }); malen(); }
  function zeichnen() {
    var extra = gesammelt().map(function (it) { return C.bildSchluessel(it.id, plan.seiten[it.id]); });
    malen();
    C.bilderLaden(plan).then(function (b) { dazu(b); return C.bilderLaden(plan, extra); }).then(dazu);
    var L = C.lage(plan.vorlage, plan.anordnung), pct = function (v) { return (v * 100).toFixed(2) + '%'; };
    rahmen.setAttribute('data-vorlage', plan.vorlage);
    $$('.bb-feld', wurzel).forEach(function (b) {
      var id = b.getAttribute('data-feld'), l = id === 'minderheit' ? L.minderheit : L[id];
      b.style.setProperty('--x', pct(l.mx)); b.style.setProperty('--y', pct(l.my)); b.style.setProperty('--d', pct(l.mass * 1.18));
      if (id === 'minderheit') return;
      var e = plan.felder[id], it = e && I.item(e.id);
      b.setAttribute('data-belegt', it ? 'ja' : 'nein');
      $('.bb-feld-sr', b).textContent = ': ' + (it ? it.name : 'leer');
    });
    anzeigen();
  }

  function anzeigen() {
    var voll = I.felder.filter(function (f) { return plan.felder[f.id]; }), offen = I.felder.filter(function (f) { return !plan.felder[f.id]; });
    $('[data-fortschritt-zahl]').textContent = voll.length;
    I.felder.forEach(function (f) {
      var an = !!plan.felder[f.id];
      $('[data-punkt="' + f.id + '"]').classList.toggle('an', an);
      $('[data-reiter="' + f.id + '"]').setAttribute('data-belegt', an ? 'ja' : 'nein');
      var e = plan.felder[f.id], im = $('[data-im-feld="' + f.id + '"]');
      im.innerHTML = e ? 'Im Feld: <b>' + esc(I.item(e.id).name) + '</b>' : 'Das Feld ist noch leer.';
      var k = $('[data-einsetzen="' + f.id + '"] [data-einsetzen-text]'), n = kandidaten(f.id).length;
      k.textContent = e ? 'Neu abstimmen' : n > 1 ? 'Mehrheit einsetzen' : 'Fundstück einsetzen';
    });
    var fertig = $('[data-fertig]'), ok = offen.length === 0;
    fertig.setAttribute('aria-disabled', ok ? 'false' : 'true');
    // Am Knopf selbst steht, welche Felder noch fehlen (Bewerter 3: mit 5 von 6 Feldern war nicht klar, warum nichts geschieht)
    var namen = offen.map(function (f) { return f.name; });
    $('[data-fertig-hinweis]').hidden = !ok;
    $('[data-fertig-fehlt]').hidden = ok;
    $('[data-fertig-fehlt]').textContent = ok ? '' : 'Erst noch füllen: '
      + (namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] : namen[0]);
    var m = C.minderheit(plan), mi = m && I.item(m.id);
    $('[data-minderheit-name]').textContent = mi ? A.mitteSatz(plan)
      : HERZ[plan.vorlage] + T(': noch leer. Hier landet das Fundstück, das bei einer Abstimmung knapp verliert.', ': noch leer. Hier kommt Platz zwei hin.');
    $('.bb-feld--minderheit .sr').textContent = ': ' + (mi ? mi.name : 'leer');
    $('.bb-feld--minderheit').setAttribute('data-belegt', mi ? 'ja' : 'nein');
    $('[data-aktion="rueckgaengig"]').disabled = !zurueck.length;
    $('[data-aktion="wiederholen"]').disabled = !vor.length;
    var demo = $('[data-beispiel-demo]'); if (demo) demo.hidden = !plan.beispiel;
    A.zeigen(plan);
    werkzeugReihe();
  }

  // ------------------------------------------------------------ Kandidaten je Feld
  function gesammelt() { return I.gesammelt().map(function (e) { return I.item(e.id); }).filter(Boolean); }
  function kandidaten(f) { return gesammelt().filter(function (it) { return it.feld === f; }); }
  function bildVon(it) { return C.bildSchluessel(it.id, plan.seiten[it.id]); }
  function ortText(it) { return I.orte[it.ort].kurz; }

  function kandidatHtml(it, f) {
    var n = (plan.stimmen[f] || {})[it.id] || 0, seite = plan.seiten[it.id] || (it.wende && it.wende[0].id);
    var wende = it.wende ? '<fieldset class="bb-wende"><legend>' + esc(it.frage) + '</legend>' + it.wende.map(function (w) {
      return '<label><input type="radio" name="wende-' + it.id + '" value="' + w.id + '" data-wende="' + it.id + '"' + (seite === w.id ? ' checked' : '') + '><span>' + esc(w.name) + '</span></label>';
    }).join('') + '</fieldset>' : '';
    return '<li class="bb-kandidat" data-item="' + it.id + '">'
      + '<button type="button" class="bb-kandidat-bild" data-aufnehmen="' + it.id + '" aria-pressed="false" aria-label="' + esc(it.name) + ' aufnehmen und ins Bild ziehen"><img src="bildbeitrag/items/' + bildVon(it) + '.webp" width="768" height="768" alt="" decoding="async"></button>'
      + '<div class="bb-kandidat-text"><strong>' + esc(it.name) + '</strong><span>' + esc(ortText(it)) + '</span>' + wende + '</div>'
      + '<div class="bb-hand" role="group" aria-label="Hände für ' + esc(it.name) + '">'
      + '<button type="button" class="bb-hand-knopf" data-hand="-1" data-hand-item="' + it.id + '" aria-label="Eine Hand weniger für ' + esc(it.name) + '"><svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#bb-minus"/></svg></button>'
      + '<span class="bb-hand-wert"><output class="bb-hand-zahl" data-hand-zahl="' + it.id + '" aria-live="polite">' + n + '</output> <span data-hand-einheit="' + it.id + '">' + (n === 1 ? 'Hand' : 'Hände') + '</span></span>'
      + '<button type="button" class="bb-hand-knopf" data-hand="1" data-hand-item="' + it.id + '" aria-label="Eine Hand mehr für ' + esc(it.name) + '"><svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#bb-plus"/></svg></button></div></li>';
  }
  var sammlungStand = '';
  function sammlungSchluessel() { return gesammelt().map(function (it) { return it.id; }).sort().join(','); }
  function listenBauen() {
    sammlungStand = sammlungSchluessel();
    I.felder.forEach(function (f) {
      var liste = kandidaten(f.id), ul = $('[data-kandidaten="' + f.id + '"]');
      ul.innerHTML = liste.length ? liste.map(function (it) { return kandidatHtml(it, f.id); }).join('')
        : '<li class="bb-kandidat-leer">' + T('Noch kein Fundstück für dieses Feld. Spielt ein Minispiel zum Thema ', 'Noch kein Fundstück. Spielt ein Spiel zum Thema ') + esc(f.name) + '.</li>';
      $('[data-tafel="' + f.id + '"] [data-tafel-hilfe]').textContent = liste.length > 1
        ? T('Hebt die Hand für euer Fundstück. Tippt die Zahl der Hände ein. Die Mehrheit kommt ins Feld.', 'Hebt die Hand. Tippt die Zahl ein. Die meisten Hände gewinnen.')
        : liste.length ? T('Ihr habt ein Fundstück für dieses Feld. Setzt es ein.', 'Ihr habt ein Fundstück. Setzt es ein.') : 'Hier fehlt noch ein Fundstück.';
      $('[data-einsetzen="' + f.id + '"]').disabled = !liste.length;
      tafelMeldung(f.id);
    });
    // eine schon aufgenommene Karte bleibt nach dem Neuaufbau aufgenommen
    $$('[data-aufnehmen]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-aufnehmen') === aufgenommen ? 'true' : 'false'); });
    $$('.bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--auf', !!aufgenommen && k.getAttribute('data-item') === aufgenommen); });
  }

  // ------------------------------------------------------------ Einsetzen
  /** Hinweis zur Abstimmung, für alle sichtbar neben dem Knopf (an der Stelle von „Im Feld: …“, nichts verschiebt sich);
   *  bei Gleichstand sind die Karten mit gleich vielen Händen umrandet. Ohne Text: Hinweis weg. */
  function tafelMeldung(f, text, gleich) {
    var p = $('[data-tafel-meldung="' + f + '"]'); if (!p) return;
    p.textContent = text || ''; p.hidden = !text;
    $('[data-im-feld="' + f + '"]').hidden = !!text;
    $$('[data-tafel="' + f + '"] .bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--gleich', !!gleich && gleich.indexOf(k.getAttribute('data-item')) >= 0); });
    if (text) { melden(text); p.scrollIntoView({ behavior: 'auto', block: 'nearest' }); }
  }
  function setzen(f, id, gegen) {
    tafelMeldung(f);
    merken();
    plan.felder[f] = { id: id, seite: plan.seiten[id] || null, stimmen: ((plan.stimmen[f] || {})[id]) || 0, gegen: gegen || [] };
    nachAenderung();
    var it = I.item(id);
    melden(it.name + ' ist jetzt im Feld ' + feld(f).name + '.');
    inBlick(rahmen, 'center'); feldLeuchten(f);
    // letztes Feld gefüllt: „Bild abgeben“ kommt mit ins Fenster, solange das Bild dabei ganz stehen bleibt
    var rest = $('.bb-abgabe', wurzel).getBoundingClientRect().bottom + 10 - unterkante();
    if (C.vollstaendig(plan) && rest > 0 && rest <= rahmen.getBoundingClientRect().top) window.scrollBy(0, rest);
  }
  function verlierer(f, sieger) {
    var st = plan.stimmen[f] || {};
    return Object.keys(st).filter(function (id) { return id !== sieger && st[id] > 0; })
      .map(function (id) { return { id: id, seite: plan.seiten[id] || null, stimmen: st[id] }; });
  }
  function einsetzen(f) {
    var liste = kandidaten(f), st = plan.stimmen[f] || {};
    if (!liste.length) return;
    if (liste.length === 1) { setzen(f, liste[0].id, []); return; }
    var max = 0, beste = [];
    liste.forEach(function (it) { var n = st[it.id] || 0; if (n > max) { max = n; beste = [it.id]; } else if (n === max && n > 0) beste.push(it.id); });
    if (!max) { tafelMeldung(f, T('Zählt zuerst die Hände. Tippt dann die Zahl ein.', 'Zählt erst die Hände. Tippt dann die Zahl ein.')); return; }
    if (beste.length > 1) {
      var namen = beste.map(function (id) { return I.item(id).name; }), letzter = namen.pop();
      tafelMeldung(f, T('Gleichstand: ' + namen.join(', ') + ' und ' + letzter + ' haben je ' + max + (max === 1 ? ' Hand' : ' Hände') + '. Stimmt noch einmal ab.',
        'Gleichstand! Gleich viele Hände. Stimmt noch einmal ab.'), beste);
      return;
    }
    setzen(f, beste[0], verlierer(f, beste[0]));
  }
  function direktSetzen(id, f) {
    var it = I.item(id);
    if (!it) return false;
    if (it.feld !== f) { melden(it.name + ' passt ins Feld ' + feld(it.feld).name + '.'); feldLeuchten(it.feld); return false; }
    setzen(f, id, verlierer(f, id));
    return true;
  }
  function feldLeuchten(f) {
    var b = $('.bb-feld[data-feld="' + f + '"]');
    if (!b) return;
    b.classList.remove('bb-feld--neu'); void b.offsetWidth; b.classList.add('bb-feld--neu');
  }
  function nachAenderung() { speichern(); zeichnen(); kiAnzeigen(); }

  // ------------------------------------------------------------ Reiter und Schublade
  function reiterWaehlen(id, fokus) {
    if (feld(plan.aktiv) && plan.aktiv !== id) tafelMeldung(plan.aktiv);
    plan.aktiv = id;
    $$('[data-reiter]').forEach(function (r) {
      var an = r.getAttribute('data-reiter') === id;
      r.setAttribute('aria-selected', an ? 'true' : 'false'); r.tabIndex = an ? 0 : -1;
      if (an && fokus) r.focus();
    });
    $$('[data-tafel]').forEach(function (t) { t.hidden = t.getAttribute('data-tafel') !== id; });
    $$('.bb-feld').forEach(function (b) { b.classList.toggle('bb-feld--aktiv', b.getAttribute('data-feld') === id); });
    speichern();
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
  function schublade(auf) { if (auf) inBlick($('[data-schublade]'), 'nearest'); else inBlick(rahmen, 'center'); }

  // ------------------------------------------------------------ Aufnehmen: Antippen und Ziehen
  function aufnehmen(id) {
    aufgenommen = aufgenommen === id ? null : id;
    $$('.bb-kandidat').forEach(function (k) { k.classList.toggle('bb-kandidat--auf', k.getAttribute('data-item') === aufgenommen); });
    $$('[data-aufnehmen]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-aufnehmen') === aufgenommen ? 'true' : 'false'); });
    wurzel.classList.toggle('bb-hat-auf', !!aufgenommen);
    if (aufgenommen) {
      var it = I.item(aufgenommen);
      $$('.bb-feld').forEach(function (b) { b.classList.toggle('bb-feld--ziel', b.getAttribute('data-feld') === it.feld); });
      melden(it.name + ' ist aufgenommen. Tippt jetzt auf das Feld ' + feld(it.feld).name + '.');
      schublade(false);
    } else $$('.bb-feld').forEach(function (b) { b.classList.remove('bb-feld--ziel'); });
  }

  var zug = null;
  function zugStart(ev) {
    var b = ev.target.closest('[data-aufnehmen]');
    if (!b || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    zug = { id: b.getAttribute('data-aufnehmen'), x: ev.clientX, y: ev.clientY, an: false, knopf: b, pid: ev.pointerId };
  }
  function zugBewegen(ev) {
    if (!zug || ev.pointerId !== zug.pid) return;
    var geist = $('[data-geist]');
    if (!zug.an && Math.hypot(ev.clientX - zug.x, ev.clientY - zug.y) > 8) {
      zug.an = true;
      try { zug.knopf.setPointerCapture(ev.pointerId); } catch (fehler) { zug.knopf.classList.add('bb-ohne-fang'); }
      $('img', geist).src = 'bildbeitrag/items/' + bildVon(I.item(zug.id)) + '.webp';
      geist.hidden = false; wurzel.classList.add('bb-zieht');
      $$('.bb-feld').forEach(function (b) { b.classList.toggle('bb-feld--ziel', b.getAttribute('data-feld') === I.item(zug.id).feld); });
    }
    if (zug.an) { ev.preventDefault(); geist.style.transform = 'translate(' + (ev.clientX - geist.offsetWidth / 2) + 'px,' + (ev.clientY - geist.offsetHeight / 2) + 'px)'; }
  }
  function zugEnde(ev) {
    if (!zug || ev.pointerId !== zug.pid) return;
    var war = zug; zug = null;
    if (!war.an) return;
    $('[data-geist]').hidden = true; wurzel.classList.remove('bb-zieht');
    $$('.bb-feld').forEach(function (b) { b.classList.remove('bb-feld--ziel'); });
    var ziel = feldBei(ev.clientX, ev.clientY, I.item(war.id).feld);
    if (ziel) direktSetzen(war.id, ziel);
    else melden('Lasst das Fundstück über dem leuchtenden Feld los.');
    war.knopf.setAttribute('data-gezogen', '1');
  }
  /** Fangbereich: Feld unter dem Finger, oder das passende Feld, wenn der Finger nah genug ist. */
  function feldBei(x, y, passend) {
    var el = document.elementFromPoint(x, y), b = el && el.closest('.bb-feld');
    if (b && b.getAttribute('data-feld') !== 'minderheit') return b.getAttribute('data-feld');
    var p = $('.bb-feld[data-feld="' + passend + '"]').getBoundingClientRect();
    var r = Math.max(p.width, 100) * 0.75;
    return Math.hypot(x - (p.left + p.width / 2), y - (p.top + p.height / 2)) <= r ? passend : null;
  }

  // ------------------------------------------------------------ Ereignisse
  wurzel.addEventListener('pointerdown', zugStart);
  wurzel.addEventListener('pointermove', zugBewegen);
  wurzel.addEventListener('pointerup', zugEnde);
  wurzel.addEventListener('pointercancel', function () { zug = null; $('[data-geist]').hidden = true; wurzel.classList.remove('bb-zieht'); });

  wurzel.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('[data-aufnehmen]'))) {
      if (b.getAttribute('data-gezogen')) { b.removeAttribute('data-gezogen'); return; }
      aufnehmen(b.getAttribute('data-aufnehmen')); return;
    }
    if ((b = t.closest('.bb-feld'))) {
      var f = b.getAttribute('data-feld');
      if (f === 'minderheit') { melden(document.querySelector('[data-minderheit-zeile]').textContent.trim()); return; }
      if (aufgenommen) { var id = aufgenommen; aufnehmen(null); direktSetzen(id, f); return; }
      reiterWaehlen(f); schublade(true); return;
    }
    if ((b = t.closest('[data-hand]'))) {
      var it = b.getAttribute('data-hand-item'), fe = I.item(it).feld;
      tafelMeldung(fe);
      plan.stimmen[fe] = plan.stimmen[fe] || {};
      plan.stimmen[fe][it] = Math.max(0, Math.min(40, (plan.stimmen[fe][it] || 0) + Number(b.getAttribute('data-hand'))));
      $('[data-hand-zahl="' + it + '"]').textContent = plan.stimmen[fe][it];
      $('[data-hand-einheit="' + it + '"]').textContent = plan.stimmen[fe][it] === 1 ? 'Hand' : 'Hände';
      speichern(); return;
    }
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
    if (ev.key === 'Escape' && aufgenommen) { aufnehmen(null); melden('Abgelegt.'); }
  });

  wurzel.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.matches('[data-wende]')) {
      merken();
      var id = t.getAttribute('data-wende'); plan.seiten[id] = t.value;
      I.felder.forEach(function (f) { var e = plan.felder[f.id]; if (e && e.id === id) e.seite = t.value; });
      var img = $('.bb-kandidat[data-item="' + id + '"] img'); if (img) img.src = 'bildbeitrag/items/' + bildVon(I.item(id)) + '.webp';
      nachAenderung(); return;
    }
    if (t.name === 'vorlage' || t.name === 'anordnung' || t.name === 'stimmung') { merken(); plan[t.name] = t.value; nachAenderung(); }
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
  function wiederherstellen(text) { reglerSetzen(); listenBauen(); nachAenderung(); reiterWaehlen(plan.aktiv || 'macht'); melden(text); }
  function reglerSetzen() {
    ['vorlage', 'anordnung', 'stimmung'].forEach(function (n) { var r = $('input[name="' + n + '"][value="' + plan[n] + '"]'); if (r) r.checked = true; });
    groesse.value = plan.groesse; groesse.setAttribute('aria-valuetext', plan.groesse + ' Prozent');
  }

  function leerMachen() {
    merken(); plan.felder = {}; plan.stimmen = {}; plan.minderheit = null;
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
    kiMarke.hidden = !an; kiZeile.hidden = !an;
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

  $('[data-fertig]').addEventListener('click', function (ev) {
    // Abgeben erst nach der finalen Quest; die Werkstatt ist dann ohnehin verdeckt, das hier hält auch Tastatur und Skripte auf
    var finale = window.klasseSachsenFinale && window.klasseSachsenFinale.stand();
    if (!finale || !finale.geschafft) {
      ev.preventDefault();
      melden('Erst alle Stationen der Albrechtsburg spielen.' + (finale && finale.offen.length ? ' Es fehlt noch ' + finale.offen.map(function (s) { return s.name; }).join(', ') + '.' : ''));
      return;
    }
    if (!C.vollstaendig(plan)) {
      ev.preventDefault();
      var erstes = I.felder.filter(function (f) { return !plan.felder[f.id]; })[0];
      reiterWaehlen(erstes.id); schublade(true); feldLeuchten(erstes.id);
      melden('Füllt zuerst alle 6 Felder. Es fehlt noch ' + erstes.name + '.');
      return;
    }
    var kennung = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : 'b-' + Date.now().toString(36);
    try {
      window.localStorage.setItem(BEITRAG, JSON.stringify({ v: 1, kennung: kennung, zeitpunkt: new Date().toISOString(), bauplan: plan, zustand: 'wartet' }));
    } catch (fehler) { melden('Speichern geht gerade nicht. Die Lehrkraft sieht trotzdem euer Bild.'); }
  });

  // Neu aufbauen nur, wenn wirklich ein Fundstück dazukam (der Spielstand meldet auch andere Änderungen)
  window.addEventListener('sammlung-geaendert', function () { if (sammlungSchluessel() === sammlungStand) return; listenBauen(); zeichnen(); });
  document.addEventListener('einstellungen-geaendert', function () { C.zeichnen(ctx, canvas.width, plan, bilder, { editor: true }); });

  // Handy: die Werkzeuge stehen unter dem Bild. Erst wenn ihr Platz oben aus dem Fenster ist, schweben sie über der Leiste und
  // verdecken so nie „Bild abgeben“, das direkt unter dem Bild steht; bei den drei Antworten treten sie zurück.
  var antworten = $('.bb-antworten', wurzel), platz = $('[data-werkzeug-platz]', wurzel);
  if ('IntersectionObserver' in window) {
    new window.IntersectionObserver(function (e) { wurzel.toggleAttribute('data-bei-antworten', e[e.length - 1].isIntersecting); }, { rootMargin: '0px 0px -35% 0px' }).observe(antworten);
    new window.IntersectionObserver(function (e) { var x = e[e.length - 1]; platz.toggleAttribute('data-schwebt', !x.isIntersecting && x.boundingClientRect.top < 0); }).observe(platz);
  }

  reglerSetzen(); listenBauen(); reiterWaehlen(plan.aktiv || 'macht'); zeichnen();
})();

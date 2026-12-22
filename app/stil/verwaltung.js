/* klasseSachsen · Arbeitsansichten, Grundverhalten: Dialoge, Auswahlgruppen mit Pfeiltasten, Formularprüfung beim Absenden
   (Fehlerliste oben mit Sprunglinks, Fehler am Feld, „Fehler:“ im Seitentitel), Zeichenzähler, Lese-Ampel beim Tippen,
   Filter mit Adresse, Dateiablage. Seitenaktionen: verwaltung-aktionen.js (VW.aktionen). Kein Inline-Skript (CSP). */
(function () {
  'use strict';
  var $ = function (s, w) { return (w || document).querySelector(s); };
  var $$ = function (s, w) { return Array.prototype.slice.call((w || document).querySelectorAll(s)); };
  var TITEL = document.title;
  var ansage = document.createElement('p');
  ansage.className = 'sr'; ansage.setAttribute('aria-live', 'polite'); document.body.appendChild(ansage);
  var symbol = function (n) { return '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (z) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]; }); };

  var VW = window.klasseSachsenVw = {
    $: $, $$: $$, esc: esc, symbol: symbol, aktionen: {},
    ansagen: function (text) { ansage.textContent = ''; setTimeout(function () { ansage.textContent = text; }, 60); },
    entprellen: function (fn, ms) { var t; return function () { var a = arguments, d = this; clearTimeout(t); t = setTimeout(function () { fn.apply(d, a); }, ms); }; },
    meldung: function (text, art) {
      var m = $('#inhalt [data-meldung]');
      if (!m) return;
      m.setAttribute('tabindex', '-1');
      if (art) m.setAttribute('data-art', art); else m.removeAttribute('data-art');
      m.innerHTML = symbol(art === 'fehler' ? 'warnung' : art === 'hinweis' ? 'info' : 'haken') + '<span>' + esc(text) + '</span>';
      m.focus({ preventScroll: true });
      m.scrollIntoView({ block: 'center', behavior: 'auto' });
    },
    meldungWeg: function () { var m = $('#inhalt [data-meldung]'); if (m) m.innerHTML = ''; },
    jetzt: function () { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); },
    herunterladen: function (name, inhalt, typ) {
      var url = URL.createObjectURL(new Blob([inhalt], { type: typ }));
      var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
    },
  };

  /* ---------- Menü unter 1024 px (Knopf im Kopf, Leiste am Anfang des Inhalts) ---------- */
  var menueKnopf = $('[data-menue-knopf]'), leiste = document.getElementById('vw-menue');
  if (menueKnopf && leiste) {
    var menue = function (auf) { menueKnopf.setAttribute('aria-expanded', String(auf)); leiste.toggleAttribute('data-auf', auf); };
    menueKnopf.addEventListener('click', function () { menue(menueKnopf.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && leiste.hasAttribute('data-auf')) { menue(false); menueKnopf.focus(); } });
    document.addEventListener('click', function (e) { if (leiste.hasAttribute('data-auf') && !e.target.closest('#vw-menue, [data-menue-knopf]')) menue(false); });
  }

  /* ---------- Aufklappbares: am Handy nur das erste offen, im Druck alles offen ---------- */
  if (matchMedia('(max-width: 719px)').matches) $$('details[data-schmal-zu]').slice(1).forEach(function (d) { d.open = false; });
  window.addEventListener('beforeprint', function () { $$('details[data-schmal-zu]:not([open])').forEach(function (d) { d.setAttribute('data-war-zu', ''); d.open = true; }); });
  window.addEventListener('afterprint', function () { $$('details[data-war-zu]').forEach(function (d) { d.removeAttribute('data-war-zu'); d.open = false; }); });

  /* ---------- Dialoge ---------- */
  var oeffner = new WeakMap();
  VW.dialogAuf = function (d, von) {
    if (!d || d.open) return;
    oeffner.set(d, von || document.activeElement);
    d.showModal();
    var erstes = $('input:not([type=hidden]):not([hidden]), textarea, select', d) || $('[data-dialog-zu]', d);
    if (erstes) erstes.focus();
  };
  VW.dialogZu = function (d) { if (d && d.open) d.close(); };
  document.addEventListener('click', function (e) {
    var auf = e.target.closest('[data-dialog-auf]');
    if (auf) { VW.dialogAuf(document.getElementById(auf.getAttribute('data-dialog-auf')), auf); return; }
    var zu = e.target.closest('[data-dialog-zu]');
    if (zu) { VW.dialogZu(zu.closest('dialog')); return; }
    if (e.target.matches('dialog.vw-dialog')) VW.dialogZu(e.target); // Klick neben das Fenster
    var drucken = e.target.closest('[data-drucken]');
    if (drucken) {
      var d = drucken.closest('dialog');
      document.body.classList.toggle('vw-druckt-dialog', !!d);
      window.print();
    }
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('vw-druckt-dialog'); });
  $$('dialog.vw-dialog').forEach(function (d) {
    d.addEventListener('close', function () { var o = oeffner.get(d); if (o && o.focus && document.contains(o)) o.focus(); });
  });

  /* ---------- Auswahlgruppen (role=radio) mit Pfeiltasten ---------- */
  VW.radioWaehlen = function (knopf) {
    var gruppe = knopf.closest('[role=radiogroup]');
    $$('[role=radio]', gruppe).forEach(function (r) { r.setAttribute('aria-checked', r === knopf ? 'true' : 'false'); r.tabIndex = r === knopf ? 0 : -1; });
    knopf.dispatchEvent(new CustomEvent('vw-wahl', { bubbles: true }));
  };
  $$('[role=radiogroup]').forEach(function (g) {
    var r = $$('[role=radio]', g);
    r.forEach(function (k) { k.tabIndex = k.getAttribute('aria-checked') === 'true' ? 0 : -1; });
    g.addEventListener('click', function (e) { var k = e.target.closest('[role=radio]'); if (k) VW.radioWaehlen(k); });
    g.addEventListener('keydown', function (e) {
      var i = r.indexOf(document.activeElement);
      if (i < 0) return;
      var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!n) return;
      e.preventDefault();
      var z = r[(i + n + r.length) % r.length]; z.focus(); VW.radioWaehlen(z);
    });
  });

  /* ---------- Formularprüfung beim Absenden ---------- */
  var sichtbar = function (el) { return !el.closest('[hidden]') && !el.disabled; };
  var labelText = function (el) {
    var l = el.id && $('label[for="' + el.id + '"]');
    return l ? l.textContent.replace('(optional)', '').trim() : (el.closest('[data-feld]') && ($('legend, .vw-label', el.closest('[data-feld]')) || {}).textContent) || '';
  };
  var feldVon = function (el) { return el.closest('[data-feld]'); };
  VW.feldFehler = function (el, text) {
    var f = feldVon(el);
    if (f) { f.setAttribute('data-fehler', ''); var t = $('.vw-fehlertext span', f); if (t) t.textContent = text; }
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('data-fehler-wert', el.type === 'checkbox' || el.type === 'radio' ? String(el.checked) : el.value);
  };
  VW.feldOk = function (el) {
    var f = feldVon(el);
    if (f) { f.removeAttribute('data-fehler'); var t = $('.vw-fehlertext span', f); if (t) t.textContent = ''; }
    el.removeAttribute('aria-invalid');
  };
  var minuten = function (t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

  function pruefeFeld(el, form) {
    var v = (el.value || '').trim(), a = function (n) { return el.getAttribute(n); };
    if (el.matches('[data-paket]') && !el.files.length && !form.hasAttribute('data-beispiel')) return 'Paket wählen: ZIP oder JSON.';
    if (el.type === 'file' && el.files.length) { var df = VW.dateiPruefen(el); if (df && df.fehler) return df.fehler; }
    if (a('data-pflicht-haken') !== null && !el.checked) return a('data-pflicht-haken');
    if (a('data-pflicht-gruppe') !== null && !$('input[name="' + el.name + '"]:checked', form)) return a('data-pflicht-gruppe');
    if (a('data-pflicht') !== null && !v) return a('data-pflicht');
    if (!v) return '';
    if (a('data-muster') && !new RegExp(a('data-muster')).test(v)) return a('data-muster-fehler');
    if (a('data-min') !== null) {
      var n = Number(v.replace(',', '.'));
      if (!/^\d+([.,]\d+)?$/.test(v) || n < Number(a('data-min')) || n > Number(a('data-max'))) return a('data-bereich');
    }
    if (a('data-eindeutig') !== null) {
      var gleich = $$('[data-teamname]', form).filter(function (x) { return x !== el && sichtbar(x) && x.value.trim().toLowerCase() === v.toLowerCase(); });
      if (gleich.length) return a('data-eindeutig');
    }
    if (a('data-gleich') !== null && v.toLowerCase() !== a('data-gleich').toLowerCase()) return a('data-gleich-fehler');
    if (a('data-vergeben') && a('data-vergeben').split(' ').indexOf(v.toUpperCase()) >= 0) return a('data-vergeben-fehler');
    if (a('data-werktag') !== null) { var tag = new Date(v + 'T12:00').getDay(); if (tag === 0 || tag === 6) return a('data-werktag'); }
    if (a('data-fenster') !== null) { var m = minuten(v); if (m === null || (m > 360 && m < 1020)) return a('data-fenster'); }
    if (a('data-wortliste') !== null) {
      var w = v.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      if (w.length < 12) return 'Mindestens 12 Namen eintragen, mit Komma getrennt. Jetzt: ' + w.length + '.';
      if (w.some(function (x) { return x.length > 16; })) return 'Jeder Name höchstens 16 Zeichen.';
    }
    if (a('data-max-woerter')) {
      var zahlW = v.split(/\s+/).length, maxW = Number(a('data-max-woerter'));
      if (zahlW > maxW) return 'Kürzen: höchstens ' + (maxW === 5 ? 'fünf' : maxW) + ' Wörter, jetzt ' + zahlW + '.';
    }
    if (a('data-zaehler') && v.length > Number(a('data-zaehler'))) return labelText(el) + ': höchstens ' + a('data-zaehler') + ' Zeichen.';
    if (a('data-ampel') && window.klasseSachsenAmpel && window.klasseSachsenAmpel.stufe(v, a('data-ampel')) === 'rot')
      return '„' + labelText(el) + '“ ist zu schwer zu lesen. Kürzen, bis die Ampel nicht mehr rot ist.';
    return '';
  }

  function felderVon(form) {
    var innen = $$('input, textarea, select', form);
    var aussen = form.id ? $$('[form="' + form.id + '"]').filter(function (x) { return x.matches('input, textarea, select'); }) : [];
    return innen.concat(aussen).filter(function (el) { return el.type !== 'submit' && el.type !== 'button' && sichtbar(el); });
  }

  VW.pruefen = function (form) {
    var fehler = [], gruppen = {};
    felderVon(form).forEach(function (el) {
      if (el.type === 'radio') { if (gruppen[el.name]) return; gruppen[el.name] = 1; }
      VW.feldOk(el);
      var text = pruefeFeld(el, form);
      if (text && el.closest('[data-entwurf]')) return; // unfertiger Entwurf hält den Ort nicht auf, er bleibt Entwurf (VW.offeneEntwuerfe)
      if (text) { VW.feldFehler(el, text); fehler.push({ el: el, text: text }); }
    });
    var liste = $('.vw-fehlerliste', form);
    if (!fehler.length) { if (liste) liste.hidden = true; document.title = TITEL; return true; }
    fehler.forEach(function (f) { var d = f.el.closest('details'); if (d) d.open = true; });
    var editor = form.closest('[data-editor]');
    if (editor) editor.setAttribute('data-ansicht', 'felder');
    document.title = 'Fehler: ' + TITEL;
    if (liste) {
      $('[data-fehler-titel]', liste).textContent = fehler.length === 1 ? 'Eine Angabe fehlt oder passt nicht' : fehler.length + ' Angaben fehlen oder passen nicht';
      $('[data-fehler-punkte]', liste).innerHTML = fehler.map(function (f, i) {
        if (!f.el.id) f.el.id = 'feld-' + (f.el.name || 'angabe') + '-' + i;
        return '<li><a href="#' + (f.el.id || '') + '" data-zu-feld="' + (f.el.id || '') + '">' + esc(f.text) + '</a></li>';
      }).join('');
      liste.hidden = false; liste.focus();
    } else fehler[0].el.focus();
    return false;
  };

  /** Entwürfe (Minispiele) mit offenen Angaben: [{ spiel, titel, felder: [Feldname] }] */
  VW.offeneEntwuerfe = function (form) {
    return $$('[data-entwurf]', form).map(function (d) {
      return { spiel: d.getAttribute('data-spiel'), titel: ($('[data-v="titel"]', d) || {}).value || 'Ohne Titel',
        felder: felderVon(form).filter(function (el) { return d.contains(el) && pruefeFeld(el, form); }).map(labelText) };
    }).filter(function (x) { return x.felder.length; });
  };

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.matches('[data-pruefen]')) return;
    e.preventDefault();
    if (!VW.pruefen(form)) return;
    var aktion = VW.aktionen[form.getAttribute('data-aktion')];
    var ergebnis = aktion ? aktion(form, e.submitter) : null;
    var dlg = form.closest('dialog');
    if (ergebnis === false) return;
    if (dlg) VW.dialogZu(dlg);
    VW.meldung(typeof ergebnis === 'string' ? ergebnis : form.getAttribute('data-erfolg') || 'Gespeichert.');
  });
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zu-feld]');
    if (z) { e.preventDefault(); var el = document.getElementById(z.getAttribute('data-zu-feld')); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } }
    var ab = e.target.closest('[data-absenden]');
    if (ab) ab.closest('form').requestSubmit();
  });
  // Fehler am Feld verschwinden, sobald die Eingabe geändert ist (geprüft wird erst beim nächsten Absenden)
  // Bei Texteingaben schon beim Tippen (input), damit das Formular nicht erst beim Verlassen springt und den nächsten Tipp verschluckt
  function fehlerWeg(e) { if (e.target.type === 'file') return; var el = e.target;
    if (el.type === 'radio' && el.name) { $$('input[type=radio][aria-invalid]', el.form || document).forEach(function (r) { if (r.name === el.name) VW.feldOk(r); }); return; }
    if (!el.getAttribute || !el.getAttribute('aria-invalid')) return;
    // erst eine echte Änderung nimmt den Fehler weg (Fokuswechsel zur Fehlerliste löst sonst change aus)
    if ((el.type === 'checkbox' || el.type === 'radio' ? String(el.checked) : el.value) !== el.getAttribute('data-fehler-wert')) VW.feldOk(el); }
  document.addEventListener('change', fehlerWeg);
  document.addEventListener('input', fehlerWeg);

  /* ---------- Zeichenzähler und Lese-Ampel ---------- */
  function zaehlen(el, still) {
    var max = Number(el.getAttribute('data-zaehler')), rest = max - el.value.length, p = document.getElementById(el.id + '-zaehler');
    if (!p) return;
    var text = rest >= 0 ? 'Noch ' + rest + ' von ' + max + ' Zeichen' : (-rest) + ' Zeichen zu viel';
    // Handprüfung 21.12.2026 B10 (4.1.3): beim Laden und Setzen still; angesagt wird erst, wenn jemand im Feld steht (focusin unten)
    if (still && document.activeElement !== el) p.removeAttribute('aria-live');
    p.textContent = text;
    if (rest < 0) p.setAttribute('data-ueber', ''); else p.removeAttribute('data-ueber');
  }
  VW.ampel = function (el) {
    var aus = document.getElementById(el.id + '-ampel'), A = window.klasseSachsenAmpel;
    if (!aus || !A) return;
    var ziel = el.getAttribute('data-ampel'), alt = aus.getAttribute('data-stufe'), neu = A.stufe(el.value, ziel);
    var mehr = aus.querySelector('details'), offen = mehr && mehr.open;
    aus.innerHTML = A.html(el.value, ziel); aus.setAttribute('data-stufe', neu);
    // Was aufgeklappt ist, bleibt beim Tippen aufgeklappt
    mehr = aus.querySelector('details'); if (mehr && offen) mehr.open = true;
    if (alt !== neu) VW.ansagen('Lese-Ampel: ' + A.STUFE[neu]);
  };
  var ampelSpaeter = VW.entprellen(VW.ampel, 250), zaehlerSpaeter = VW.entprellen(zaehlen, 400);
  $$('[data-zaehler]').forEach(function (el) { zaehlen(el, true); });
  document.addEventListener('focusin', function (e) {
    var el = e.target, p = el && el.hasAttribute && el.hasAttribute('data-zaehler') && document.getElementById(el.id + '-zaehler');
    if (p) p.setAttribute('aria-live', 'polite');
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.hasAttribute && el.hasAttribute('data-zaehler')) zaehlerSpaeter(el);
    if (el.hasAttribute && el.hasAttribute('data-ampel')) ampelSpaeter(el);
  });
  VW.feldSetzen = function (el, wert) { el.value = wert; if (el.hasAttribute('data-zaehler')) zaehlen(el, true); if (el.hasAttribute('data-ampel')) VW.ampel(el); VW.feldOk(el); };

  /* ---------- Filter (Chips, Auswahl), Stand in der Adresse ---------- */
  $$('[data-filter]').forEach(function (leiste) {
    var bereich = leiste.closest('section'), ziel = $('[data-filter-ziel]', bereich), stand = $('[data-filter-stand]', leiste), leer = $('[data-filter-leer]', bereich);
    var zustand = {}, anfang = stand ? stand.textContent : '';
    var adresse = new URLSearchParams(location.search);
    function anwenden(schreiben) {
      // Einträge jedes Mal frisch lesen (neu angelegte zählen mit); ein Eintrag darf mehrere Werte tragen, mit Leerzeichen getrennt
      var eintraege = $$('[data-filter-ort]', ziel), n = 0;
      eintraege.forEach(function (x) {
        var zeigen = Object.keys(zustand).every(function (k) { return zustand[k] === 'alle' || (x.getAttribute('data-filter-' + k) || '').split(' ').indexOf(zustand[k]) >= 0; });
        x.hidden = !zeigen; if (zeigen) n++;
      });
      $$('[data-gruppe-zustand]', ziel).forEach(function (g) {
        var da = $$('[data-filter-ort]', g).filter(function (x) { return !x.hidden; }).length, zahl = $('[data-gruppe-zahl]', g);
        g.hidden = !da; if (zahl) zahl.textContent = da + (da === 1 ? ' Minispiel' : ' Minispiele');
        if (da && g.tagName === 'DETAILS' && n < eintraege.length) g.open = true; // gefiltert: Treffer sofort zeigen
      });
      if (leer) leer.hidden = n > 0;
      if (stand) stand.textContent = n === eintraege.length ? anfang : n + ' von ' + eintraege.length + ' angezeigt';
      if (schreiben) {
        var p = new URLSearchParams(location.search);
        Object.keys(zustand).forEach(function (k) { if (zustand[k] === 'alle') p.delete(k); else p.set(k, zustand[k]); });
        history.pushState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
      }
    }
    $$('[data-filter-wert]', leiste).forEach(function (k) {
      var t = k.getAttribute('data-filter-wert').split(':'); if (!(t[0] in zustand)) zustand[t[0]] = 'alle';
      k.addEventListener('vw-wahl', function () { zustand[t[0]] = t[1]; anwenden(true); });
    });
    $$('[data-filter-auswahl]', leiste).forEach(function (s) {
      var k = s.getAttribute('data-filter-auswahl'); zustand[k] = 'alle';
      s.addEventListener('change', function () { zustand[k] = s.value; anwenden(true); });
    });
    // Stand aus der Adresse lesen: beim Laden und bei Zurück/Vor (popstate)
    function ausAdresse() {
      adresse = new URLSearchParams(location.search);
      var werte = $$('[data-filter-wert]', leiste).map(function (c) { return c.getAttribute('data-filter-wert'); });
      Object.keys(zustand).forEach(function (k) {
        var w = adresse.get(k) || 'alle', chips = werte.filter(function (x) { return x.indexOf(k + ':') === 0; });
        zustand[k] = chips.length && chips.indexOf(k + ':' + w) < 0 ? 'alle' : w; // unbekannter Wert in der Adresse: alles zeigen
      });
      $$('[data-filter-wert]', leiste).forEach(function (c) { var t = c.getAttribute('data-filter-wert').split(':'); if (zustand[t[0]] === t[1]) { $$('[role=radio]', c.closest('[role=radiogroup]')).forEach(function (r) { r.setAttribute('aria-checked', r === c ? 'true' : 'false'); r.tabIndex = r === c ? 0 : -1; }); } });
      $$('[data-filter-auswahl]', leiste).forEach(function (s) { var w = zustand[s.getAttribute('data-filter-auswahl')]; s.value = $('option[value="' + w + '"]', s) ? w : 'alle'; });
      anwenden(false);
    }
    window.addEventListener('popstate', ausAdresse);
    if (bereich) $$('[data-filter-reset]', bereich).forEach(function (r) {
      r.addEventListener('click', function () {
        Object.keys(zustand).forEach(function (k) { zustand[k] = 'alle'; });
        $$('[data-filter-wert$=":alle"]', leiste).forEach(function (k) { VW.radioWaehlen(k); });
        $$('[data-filter-auswahl]', leiste).forEach(function (s) { s.value = 'alle'; });
        anwenden(true); var erstes = $('[data-filter-wert]', leiste); if (erstes) erstes.focus();
      });
    });
    ausAdresse();
  });

  /* ---------- Dateiablage: ziehen, prüfen, Stand je Datei ---------- */
  var groesse = function (b) { return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; };
  VW.groesse = groesse;
  VW.dateiPruefen = function (input) {
    var f = input.files && input.files[0];
    if (!f) return null;
    var erlaubt = (input.getAttribute('accept') || '').split(',').map(function (x) { return x.trim().toLowerCase(); });
    var endung = '.' + f.name.split('.').pop().toLowerCase();
    var typOk = !erlaubt.length || erlaubt.some(function (x) { return x === endung || x === f.type || (x.slice(-2) === '/*' && f.type.indexOf(x.slice(0, -1)) === 0); });
    var max = Number(input.getAttribute('data-max-mb') || 0);
    if (!typOk) return { datei: f, fehler: 'Dieses Format geht nicht. Erlaubt: ' + erlaubt.filter(function (x) { return x[0] === '.' || x.indexOf('/') > 0; }).map(function (x) { return x.split('/').pop().replace('.', '').replace('svg+xml', 'svg').toUpperCase(); }).filter(function (x, i, l) { return l.indexOf(x) === i; }).join(', ') + '.' };
    if (max && f.size > max * 1048576) return { datei: f, fehler: 'Die Datei ist ' + groesse(f.size) + ' groß, erlaubt sind höchstens ' + max + ' MB.' };
    return { datei: f };
  };
  $$('[data-ablage]').forEach(function (z) {
    var input = $('input[type=file]', z);
    ['dragenter', 'dragover'].forEach(function (t) { z.addEventListener(t, function (e) { e.preventDefault(); z.setAttribute('data-ziehen', ''); }); });
    ['dragleave', 'drop'].forEach(function (t) { z.addEventListener(t, function () { z.removeAttribute('data-ziehen'); }); });
    z.addEventListener('drop', function (e) {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files.length) { input.files = e.dataTransfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });
})();

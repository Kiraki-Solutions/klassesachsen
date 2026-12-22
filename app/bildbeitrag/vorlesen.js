/* klasseSachsen · Vorlesen in Sammlung, Bild und Freigabe, mit mitlaufendem Wort.
   Knopf: <button data-vorlesen-knopf data-vorlese="<id>">; Text: <span data-vorlese-ziel="<id>-normal|einfach">.
   Ton: die vorab erzeugte Aufnahme zum Text (stil/vorlese-ton.js, KI-Stimme, dieselbe wie überall in der App); hat der Text keine
   Aufnahme (geändert, Redaktion), liest die Stimme des Geräts. Tempo wie überall: Abspielrate 0,8, 1 und 1,2.
   Tippt man während des Vorlesens auf einen Satz, beginnt der Ton bei diesem Satz. Kein Vermerk zur Stimme am Knopf (KI-Vermerke nur, wo
   sie Pflicht sind); die Seite „Einsatz von KI“ nennt die Stimme. */
(function () {
  'use strict';
  var E = function () { return window.klasseSachsenEinstellungen; };
  var lauf = null; // { knopf, ziel, spans, ton }
  var synth = window.speechSynthesis;
  var geraet = null; // { knopf, ziel }

  function geraetStopp() {
    if (!geraet) return;
    if (synth) synth.cancel();
    if (geraet.ziel) { geraet.ziel.classList.remove('bb-liest'); geraet.ziel.querySelectorAll('.bb-wort--an').forEach(function (s) { s.classList.remove('bb-wort--an'); }); }
    knopfZustand(geraet.knopf, false);
    geraet = null;
  }

  function geraetStarten(knopf, id, f) {
    if (geraet && geraet.knopf === knopf) { geraetStopp(); return Promise.resolve(); }
    stopp(); geraetStopp();
    var ziel = zielFuer(id, f);
    if (!ziel || !synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      fehlerZeigen(knopf, 'Vorlesen geht auf diesem Gerät nicht. Lest den Text selbst.');
      return Promise.resolve();
    }
    var spans = woerterLegen(ziel), text = spans.map(function (s) { return s.textContent; }).join(' ');
    var ab = [], pos = 0;
    spans.forEach(function (s) { ab.push(pos); pos += s.textContent.length + 1; });
    var u = new window.SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = Math.max(0.6, Math.min(1.4, (E() ? E().wpm() : 130) / 130));
    var deutsch = synth.getVoices().filter(function (v) { return /^de/i.test(v.lang); })[0];
    if (deutsch) u.voice = deutsch;
    geraet = { knopf: knopf, ziel: ziel };
    var mein = geraet;
    u.onboundary = function (e) {
      if (geraet !== mein || (e.name && e.name !== 'word')) return;
      spans.forEach(function (s, j) { s.classList.toggle('bb-wort--an', e.charIndex >= ab[j] && e.charIndex < ab[j] + s.textContent.length + 1); });
    };
    u.onend = u.onerror = function () { if (geraet === mein) geraetStopp(); };
    ziel.classList.add('bb-liest');
    knopfZustand(knopf, true);
    synth.speak(u);
    return Promise.resolve();
  }

  function fassung() { return E() && E().lesen().sprache === 'einfach' ? 'einfach' : 'normal'; }
  function zielFuer(id, f) { return document.querySelector('[data-vorlese-ziel="' + id + '-' + f + '"]'); }
  /** Wörter im Ziel in <span class="bb-wort"> legen (Struktur bleibt, z. B. Satzzeilen). */
  function woerterLegen(ziel) {
    if (ziel.querySelector('.bb-wort')) return [].slice.call(ziel.querySelectorAll('.bb-wort'));
    var gang = document.createTreeWalker(ziel, NodeFilter.SHOW_TEXT), knoten = [], n;
    while ((n = gang.nextNode())) knoten.push(n);
    knoten.forEach(function (t) {
      var teile = t.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
      teile.forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span'); s.className = 'bb-wort'; s.textContent = w; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    return [].slice.call(ziel.querySelectorAll('.bb-wort'));
  }

  function knopfZustand(knopf, an) {
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
    var t = knopf.querySelector('[data-vorlesen-text]');
    if (t) t.textContent = an ? 'Anhalten' : 'Vorlesen';
    knopf.classList.remove('bb-vorlesen--wartet');
  }

  function stopp() {
    if (!lauf) return;
    var alt = lauf;
    lauf = null;
    alt.ton.stopp();
    alt.spans.forEach(function (s) { s.classList.remove('bb-wort--an'); });
    if (alt.ziel) alt.ziel.classList.remove('bb-liest');
    knopfZustand(alt.knopf, false);
  }

  function tempo() { return E() ? E().lesen().vorlesetempo : 'normal'; }

  /* Aufnahme zum Text des Ziels (stil/vorlese-ton.js); ohne Aufnahme liest die Stimme des Geräts */
  function starten(knopf, automatisch) {
    var id = knopf.getAttribute('data-vorlese'), f = fassung();
    var T = window.klasseSachsenTon, ziel = zielFuer(id, f);
    var spans = ziel ? woerterLegen(ziel) : [];
    var text = spans.map(function (s) { return s.textContent; }).join(' ');
    if (!T || !T.hat(text)) return geraetStarten(knopf, id, f);
    geraetStopp();
    if (lauf && lauf.knopf === knopf) { stopp(); return Promise.resolve(); }
    var alt = knopf.parentNode && knopf.parentNode.querySelector('.bb-vorlesen-fehler');
    if (alt) alt.remove();
    stopp();
    var mein = { knopf: knopf, ziel: ziel, spans: spans, ton: null };
    mein.ton = T.spielen([{ text: text, spans: spans }], {
      tempo: tempo(),
      markiere: function (an) { spans.forEach(function (s) { s.classList.toggle('bb-wort--an', s === an); }); },
      ende: function () { if (lauf === mein) stopp(); },
      fehler: function (fehler) {
        if (lauf !== mein) return;
        stopp();
        knopf.classList.add('bb-vorlesen--wartet');
        if (automatisch) return;
        var meldeText = fehler && fehler.name === 'NotAllowedError' ? 'Tippt noch einmal auf Vorlesen.'
          : navigator.onLine === false ? 'Ohne Netz fehlt dieser Ton. Lest den Text selbst oder versucht es später mit Netz.'
            : 'Der Ton lädt gerade nicht. Tippt noch einmal.';
        meldung(meldeText);
        fehlerZeigen(knopf, meldeText);
      },
    });
    if (!mein.ton) return geraetStarten(knopf, id, f);
    lauf = mein;
    if (ziel) ziel.classList.add('bb-liest');
    knopfZustand(knopf, true);
    return Promise.resolve();
  }

  /** Sichtbare Meldung neben dem Knopf (ohne Netz kam nichts); verschwindet beim nächsten Versuch. */
  function fehlerZeigen(knopf, text) {
    var feld = knopf.parentNode.querySelector('.bb-vorlesen-fehler');
    if (!feld) {
      feld = document.createElement('span');
      feld.className = 'bb-vorlesen-fehler';
      knopf.insertAdjacentElement('afterend', feld);
    }
    feld.textContent = text;
  }

  function meldung(text) {
    var m = document.querySelector('[data-meldung]');
    if (m) { m.textContent = ''; window.setTimeout(function () { m.textContent = text; }, 30); }
  }

  document.addEventListener('click', function (ev) {
    var knopf = ev.target.closest && ev.target.closest('[data-vorlesen-knopf]');
    if (knopf) { ev.preventDefault(); starten(knopf, false); return; }
    var wort = ev.target.closest && ev.target.closest('.bb-liest .bb-wort');
    if (wort && lauf) lauf.ton.springe(wort);
  });
  document.addEventListener('einstellungen-geaendert', function (ev) {
    var n = ev.detail && ev.detail.name;
    if (n === 'vorlesetempo' && lauf) {
      lauf.ton.tempo(ev.detail.wert);
    } else if (n === 'sprache' || n === 'vorlesen') { stopp(); geraetStopp(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stopp(); geraetStopp(); } });

  // „Alles vorlesen“: der erste Vorlese-Knopf der Ansicht startet selbst; lässt der Browser das nicht zu, leuchtet er.
  function automatik() {
    var e = E() && E().lesen();
    if (!e || e.vorlesen !== 'an' || e.allesvorlesen !== 'an') return;
    var erster = document.querySelector('main [data-vorlesen-knopf]');
    if (erster && erster.offsetParent !== null) starten(erster, true);
  }
  window.klasseSachsenVorlesen = { starten: starten, stopp: function () { stopp(); geraetStopp(); }, neuLegen: function (ziel) {
    if (!ziel) return;
    ziel.querySelectorAll('.bb-wort').forEach(function (s) { s.replaceWith(document.createTextNode(s.textContent)); });
    ziel.normalize();
  } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', automatik); else automatik();
})();

/* klasseSachsen · Vorlesen aus fertigen Tondateien (KI-Stimme, offline), mit mitlaufendem Wort (SPRACHE-ZIELGRUPPE V1–V4).
   Knopf: <button data-vorlesen-knopf data-vorlese="<id>">; Text: <span data-vorlese-ziel="<id>-normal|einfach">.
   Datei je Fassung: bildbeitrag/ton/<id>-<fassung>.mp3 und .json {text, dauer, worte:[[wort, start, ende]]}.
   Tempo: langsam 100, normal 130, schnell 160 Wörter je Minute; die Abspielrate rechnet aus dem Tempo der Aufnahme.
   Tippt man während des Vorlesens auf einen Satz, beginnt der Ton bei diesem Satz. Keine Gerätestimme als Ersatz. */
(function () {
  'use strict';
  var E = function () { return window.klasseSachsenEinstellungen; };
  var TON = 'bildbeitrag/ton/';
  var lauf = null; // { knopf, ziel, audio, worte, spans, timer }
  var zeiten = {};

  function fassung() { return E() && E().lesen().sprache === 'einfach' ? 'einfach' : 'normal'; }
  function zielFuer(id, f) { return document.querySelector('[data-vorlese-ziel="' + id + '-' + f + '"]'); }
  function ladeZeiten(name) {
    if (!zeiten[name]) {
      zeiten[name] = fetch(TON + name + '.json').then(function (r) {
        if (!r.ok) throw new Error('Ton fehlt: ' + name);
        return r.json();
      });
    }
    return zeiten[name];
  }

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

  function rate(daten) {
    var natuerlich = daten.worte.length && daten.dauer ? daten.worte.length / daten.dauer * 60 : 150;
    var ziel = E() ? E().wpm() : 130;
    return Math.max(0.5, Math.min(2, ziel / natuerlich));
  }

  function knopfZustand(knopf, an) {
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
    var t = knopf.querySelector('[data-vorlesen-text]');
    if (t) t.textContent = an ? 'Anhalten' : 'Vorlesen';
    knopf.classList.remove('bb-vorlesen--wartet');
  }

  function stopp() {
    if (!lauf) return;
    lauf.audio.pause();
    window.cancelAnimationFrame(lauf.timer);
    lauf.spans.forEach(function (s) { s.classList.remove('bb-wort--an'); });
    if (lauf.ziel) lauf.ziel.classList.remove('bb-liest');
    knopfZustand(lauf.knopf, false);
    lauf = null;
  }

  function mitlaufen() {
    if (!lauf) return;
    var t = lauf.audio.currentTime, idx = -1;
    for (var i = 0; i < lauf.worte.length; i++) if (t >= lauf.worte[i][1] - 0.04) idx = i;
    lauf.spans.forEach(function (s, j) { s.classList.toggle('bb-wort--an', j === Math.round(idx * lauf.spans.length / Math.max(1, lauf.worte.length))); });
    lauf.timer = window.requestAnimationFrame(mitlaufen);
  }

  /** Startzeit des Satzes, in dem das angetippte Wort steht. */
  function satzStart(wortIndex) {
    var w = lauf.worte, i = Math.min(w.length - 1, Math.round(wortIndex * w.length / Math.max(1, lauf.spans.length)));
    while (i > 0 && !/[.!?:]$/.test(w[i - 1][0])) i--;
    return Math.max(0, w[i][1] - 0.05);
  }

  function starten(knopf, automatisch) {
    var id = knopf.getAttribute('data-vorlese'), f = fassung(), name = id + '-' + f;
    if (lauf && lauf.knopf === knopf) { stopp(); return Promise.resolve(); }
    var alt = knopf.parentNode && knopf.parentNode.querySelector('.bb-vorlesen-fehler');
    if (alt) alt.remove();
    stopp();
    var audio = new Audio(TON + name + '.mp3');
    audio.preload = 'auto';
    audio.preservesPitch = true;
    var ziel = zielFuer(id, f);
    lauf = { knopf: knopf, ziel: ziel, audio: audio, worte: [], spans: ziel ? woerterLegen(ziel) : [], timer: 0 };
    var meinLauf = lauf;
    knopfZustand(knopf, true);
    return ladeZeiten(name).then(function (daten) {
      if (lauf !== meinLauf) return;
      lauf.worte = daten.worte || [];
      audio.playbackRate = rate(daten);
      audio.defaultPlaybackRate = audio.playbackRate;
      audio.addEventListener('ended', function () { if (lauf === meinLauf) stopp(); });
      if (ziel) ziel.classList.add('bb-liest');
      return audio.play().then(function () { mitlaufen(); });
    }).catch(function (fehler) {
      if (lauf === meinLauf) stopp();
      knopf.classList.add('bb-vorlesen--wartet');
      if (automatisch) return;
      var text = fehler && fehler.name === 'NotAllowedError' ? 'Tippt noch einmal auf Vorlesen.'
        : navigator.onLine === false ? 'Ohne Netz fehlt dieser Ton. Lest den Text selbst oder versucht es später mit Netz.'
          : 'Der Ton lädt gerade nicht. Tippt noch einmal.';
      meldung(text);
      fehlerZeigen(knopf, text);
    });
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
    if (wort && lauf && lauf.worte.length) {
      lauf.audio.currentTime = satzStart(lauf.spans.indexOf(wort));
      if (lauf.audio.paused) lauf.audio.play().then(mitlaufen, function () { stopp(); });
    }
  });
  document.addEventListener('einstellungen-geaendert', function (ev) {
    var n = ev.detail && ev.detail.name;
    if (n === 'vorlesetempo' && lauf) {
      ladeZeiten(lauf.knopf.getAttribute('data-vorlese') + '-' + fassung()).then(function (d) { if (lauf) lauf.audio.playbackRate = rate(d); }, stopp);
    } else if (n === 'sprache' || n === 'vorlesen') stopp();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopp(); });

  // „Alles vorlesen“: der erste Vorlese-Knopf der Ansicht startet selbst; lässt der Browser das nicht zu, leuchtet er.
  function automatik() {
    var e = E() && E().lesen();
    if (!e || e.vorlesen !== 'an' || e.allesvorlesen !== 'an') return;
    var erster = document.querySelector('main [data-vorlesen-knopf]');
    if (erster && erster.offsetParent !== null) starten(erster, true);
  }
  window.klasseSachsenVorlesen = { starten: starten, stopp: stopp, neuLegen: function (ziel) {
    if (!ziel) return;
    ziel.querySelectorAll('.bb-wort').forEach(function (s) { s.replaceWith(document.createTextNode(s.textContent)); });
    ziel.normalize();
  } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', automatik); else automatik();
})();

/* klasseSachsen · Vorlese-Ton: spielt die vorab erzeugten Aufnahmen (KI-Stimme, _quelle/vorlesen/ton_alle.py) für alle drei
   Vorlese-Wege (spielwelt/vorlesen.js, spiele/vorlesen.js, bildbeitrag/vorlesen.js), das gesprochene Wort leuchtet mit.
   Datei je Text: ton/<schluessel>.mp3 und .json {worte: [[wort, start, ende]]}; Schlüssel FNV-1a 32 Bit über die UTF-16-Zeichen von
   „<Stimme>|<Text>“, Text = Wörter mit einem Leerzeichen verbunden (gleich im Erzeuger). ton/index.json nennt Stimme und vorhandene
   Schlüssel. Fehlt eine Aufnahme (neuer Text, Redaktion, Satz mit Zahl aus dem Spiel), liest der Aufrufer mit der Stimme des Geräts.
   Ohne Netz: der Service Worker legt jede Aufnahme beim ersten Abspielen in seinen Speicher „klassesachsen-ton“ (sw.js).
   Schnittstelle window.klasseSachsenTon: hat(text), teile(ziel, spans), spielen(teile, optionen), rate(tempo). */
(function () {
  'use strict';
  var skript = document.currentScript;
  var BASIS = new URL('../', skript && skript.src ? skript.src : window.location.href).href;
  /* Elemente innerhalb eines Absatzes; jedes andere Element ist ein eigener Sprechteil (gleiche Liste in _quelle/vorlesen/texte.py) */
  var INLINE = {};
  'SPAN B STRONG EM I A ABBR SMALL MARK SUP SUB Q CITE TIME CODE S U BR WBR KBD VAR DFN BDI BDO DATA INS DEL'.split(' ')
    .forEach(function (t) { INLINE[t] = 1; });
  var TEMPO = { langsam: 0.8, normal: 1, schnell: 1.2 };
  var index = null;
  var zeiten = {};
  var bereit = window.fetch ? window.fetch(BASIS + 'ton/index.json', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && d.stimme && d.eintraege) index = d; return index; }, function () { return null; }) : Promise.resolve(null);

  function normal(text) { return String(text || '').split(/\s+/).filter(Boolean).join(' '); }

  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  /** Schlüssel der Aufnahme zu diesem Text, oder null, wenn es keine gibt (oder die Liste noch lädt). */
  function schluessel(text) {
    if (!index) return null;
    var k = fnv(index.stimme + '|' + normal(text));
    return Object.prototype.hasOwnProperty.call(index.eintraege, k) ? k : null;
  }
  function datei(k, endung) { return BASIS + 'ton/' + k + '.' + endung; }
  function ladeZeiten(k) {
    if (!zeiten[k]) {
      zeiten[k] = window.fetch(datei(k, 'json'), { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) throw new Error('Wortzeiten fehlen: ' + k);
        return r.json();
      });
      zeiten[k].catch(function () { delete zeiten[k]; });
    }
    return zeiten[k];
  }
  function rate(tempo) { return TEMPO[tempo] || 1; }

  /** Sprechteile: die Wort-Spannen eines Ziels, gruppiert nach ihrem nächsten Vorfahren, der kein INLINE-Element ist. */
  function teile(ziel, spans) {
    var gruppen = [], nach = new Map();
    spans.forEach(function (s) {
      var e = s.parentElement;
      while (e && e !== ziel && INLINE[e.tagName]) e = e.parentElement;
      if (!e) e = ziel;
      var g = nach.get(e);
      if (!g) { g = { spans: [] }; nach.set(e, g); gruppen.push(g); }
      g.spans.push(s);
    });
    gruppen.forEach(function (g) { g.text = g.spans.map(function (s) { return s.textContent; }).join(' '); });
    return gruppen;
  }

  /** Spielt die Teile nacheinander auf EINEM Audio-Element (iOS erlaubt nach dem ersten play() im Tipp auch die folgenden).
   *  o: { tempo, markiere(span|null), ende(), fehler(fehler) }. null, wenn nicht jeder Teil eine Aufnahme hat (dann Gerätestimme).
   *  Rückgabe: { stopp(), tempo(t), springe(span) } – stopp() ruft weder ende noch fehler. */
  function spielen(liste, o) {
    var keys = liste.map(function (t) { return schluessel(t.text); });
    if (!liste.length || keys.some(function (k) { return !k; })) return null;
    var audio = new window.Audio();
    audio.preload = 'auto';
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    var nr = 0, timer = 0, aus = false, an = null, r = rate(o.tempo), worte = [];
    function markiere(s) { if (s !== an) { an = s; o.markiere(s); } }
    function wortSpan(n, idx) {
      var w = worte[n], sp = liste[n].spans;
      if (idx < 0 || !w || !w.length || !sp.length) return null;
      return sp[w.length === sp.length ? idx : Math.min(sp.length - 1, Math.floor((idx + 0.5) * sp.length / w.length))];
    }
    function schleife() {
      if (aus) return;
      var w = worte[nr] || [], t = audio.currentTime, idx = -1;
      for (var i = 0; i < w.length && t >= w[i][1] - 0.04; i++) idx = i;
      markiere(wortSpan(nr, idx));
      timer = window.requestAnimationFrame(schleife);
    }
    function teil(n) {
      nr = n;
      ladeZeiten(keys[n]).then(function (d) { worte[n] = d.worte || []; }, function () { worte[n] = []; });
      audio.src = datei(keys[n], 'mp3');
      audio.defaultPlaybackRate = r;
      audio.playbackRate = r;
      return audio.play();
    }
    function beenden(rueckruf, fehler) {
      if (aus) return;
      aus = true;
      audio.pause();
      window.cancelAnimationFrame(timer);
      markiere(null);
      if (rueckruf) rueckruf(fehler);
    }
    function fehlgeschlagen(fehler) { beenden(o.fehler, fehler); }
    audio.addEventListener('ended', function () {
      if (aus) return;
      if (nr + 1 < liste.length) teil(nr + 1).catch(fehlgeschlagen); else beenden(o.ende);
    });
    audio.addEventListener('error', function () { fehlgeschlagen(audio.error); });
    teil(0).then(function () { if (!aus) schleife(); }, fehlgeschlagen);
    return {
      stopp: function () { beenden(null); },
      tempo: function (t) { r = rate(t); audio.defaultPlaybackRate = r; audio.playbackRate = r; },
      /* Springt an den Anfang des Satzes, in dem das angetippte Wort steht */
      springe: function (span) {
        var n = -1, i = -1;
        liste.some(function (t, j) { i = t.spans.indexOf(span); n = j; return i >= 0; });
        if (aus || i < 0) return;
        ladeZeiten(keys[n]).then(function (d) {
          var w = d.worte || [];
          if (aus || !w.length) return;
          var j = Math.min(w.length - 1, Math.round(i * w.length / Math.max(1, liste[n].spans.length)));
          while (j > 0 && !/[.!?:]$/.test(w[j - 1][0])) j--;
          var zeit = Math.max(0, w[j][1] - 0.05);
          if (n !== nr) {
            audio.addEventListener('loadedmetadata', function f() { audio.removeEventListener('loadedmetadata', f); audio.currentTime = zeit; });
            teil(n).catch(fehlgeschlagen);
          } else {
            audio.currentTime = zeit;
            if (audio.paused) audio.play().catch(fehlgeschlagen);
          }
        });
      },
    };
  }

  window.klasseSachsenTon = {
    bereit: bereit, normal: normal, rate: rate, teile: teile, spielen: spielen,
    hat: function (text) { return !!schluessel(text); },
    schluessel: schluessel,
  };
})();

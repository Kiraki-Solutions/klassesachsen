/* klasseSachsen · Vorlesen: Knopf [data-vorlesen="<id>"] liest den Text des Elements vor. Zuerst eine Datei am Knopf (data-audio),
   dann die vorab erzeugte Aufnahme zum Text (stil/vorlese-ton.js, KI-Stimme), sonst die Stimme des Geräts, als solche beschriftet.
   Das gesprochene Wort leuchtet mit. Drei Tempi (Abspielrate 0,8, 1 und 1,2), Start auf „Normal“, gemerkt im Gerät. */
(function () {
  'use strict';
  var TEMPO = { langsam: 0.8, normal: 1, schnell: 1.2 };
  var NAMEN = { langsam: 'Langsam', normal: 'Normal', schnell: 'Schnell' };
  var synth = window.speechSynthesis;
  /* Tempo aus den Einstellungen der Gruppe (bildbeitrag/einstellungen.js, „vorlesetempo“), gilt überall */
  var E = window.klasseSachsenEinstellungen;
  var tempo = E ? E.lesen().vorlesetempo : 'normal';
  if (!TEMPO[tempo]) tempo = 'normal';
  var aktiv = null;
  var audio = null;
  var ton = null; // laufende Aufnahme aus stil/vorlese-ton.js
  var leiste = null;
  var lauf = 0; // Nummer der gültigen Äußerung; Rückrufe älterer Äußerungen zählen nicht

  function symbol(name) {
    return '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  }
  function leisteBauen() {
    if (leiste) return leiste;
    leiste = document.createElement('div');
    leiste.className = 'sw-leiste';
    leiste.hidden = true;
    leiste.setAttribute('role', 'group');
    leiste.setAttribute('aria-label', 'Vorlesen');
    var knoepfe = Object.keys(TEMPO).map(function (t) {
      return '<button type="button" data-tempo="' + t + '" aria-pressed="' + (t === tempo) + '">' + NAMEN[t] + '</button>';
    }).join('');
    leiste.innerHTML = '<span data-stimme>Stimme eures Geräts</span><span class="sw-tempo" role="group" aria-label="Tempo">' + knoepfe
      + '</span><button type="button" data-stopp aria-label="Stopp, Vorlesen beenden">' + symbol('stopp') + 'Stopp</button>';
    document.body.appendChild(leiste);
    leiste.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tempo]');
      if (t) tempoSetzen(t.getAttribute('data-tempo'), true);
      if (e.target.closest('[data-stopp]')) stoppen();
    });
    return leiste;
  }

  /* Wörter in Spannen legen, damit das gesprochene Wort mitleuchten kann */
  function woerter(ziel) {
    if (!ziel.querySelector('.sw-wort')) {
      var text = ziel.textContent;
      ziel.textContent = '';
      var re = /(\S+)(\s*)/g;
      var m;
      while ((m = re.exec(text))) {
        var s = document.createElement('span');
        s.className = 'sw-wort';
        s.setAttribute('data-ab', String(m.index));
        s.textContent = m[1];
        ziel.appendChild(s);
        if (m[2]) ziel.appendChild(document.createTextNode(m[2]));
      }
    }
    return Array.prototype.slice.call(ziel.querySelectorAll('.sw-wort'));
  }
  function leuchten(spannen, index) {
    spannen.forEach(function (s) {
      var ab = Number(s.getAttribute('data-ab'));
      s.classList.toggle('ist-dran', index >= ab && index < ab + s.textContent.length + 1);
    });
  }

  /* Tempo wählen: Knopf markieren, im Gerät merken, laufendes Vorlesen ab dem aktuellen Wort im neuen Tempo fortsetzen.
     Vorher: der Neustart rief synth.cancel(); das
     onend/onerror der alten Äußerung kam danach an und stoppte die neue samt Leiste. Jetzt zählt nur die eigene Äußerung. */
  function tempoSetzen(neu, speichern) {
    if (!TEMPO[neu]) return;
    tempo = neu;
    if (speichern && E) E.setzen('vorlesetempo', tempo);
    if (leiste) leiste.querySelectorAll('[data-tempo]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tempo') === tempo ? 'true' : 'false'); });
    if (audio) { audio.playbackRate = TEMPO[tempo]; return; }
    if (ton) { ton.tempo(tempo); return; }
    if (aktiv && synth) sprechen(aktiv.ziel, aktiv.pos || 0);
  }

  function stoppen() {
    lauf += 1;
    if (synth) synth.cancel();
    if (audio) { audio.pause(); audio = null; }
    if (ton) { ton.stopp(); ton = null; }
    if (aktiv) {
      aktiv.knopf.setAttribute('aria-pressed', 'false');
      aktiv.ziel.querySelectorAll('.ist-dran').forEach(function (s) { s.classList.remove('ist-dran'); });
    }
    aktiv = null;
    if (leiste) leiste.hidden = true;
  }

  function starten(knopf, ziel) {
    stoppen();
    var l = leisteBauen();
    aktiv = { knopf: knopf, ziel: ziel, pos: 0 };
    knopf.setAttribute('aria-pressed', 'true');
    l.hidden = false;
    var datei = knopf.getAttribute('data-audio') || ziel.getAttribute('data-audio');
    var stimme = l.querySelector('[data-stimme]');
    if (datei) {
      stimme.textContent = 'Vorlese-Stimme';
      audio = new Audio(datei);
      audio.playbackRate = TEMPO[tempo];
      audio.addEventListener('ended', stoppen);
      audio.play().catch(function () { stoppen(); });
      return;
    }
    if (aufnahme(knopf, ziel, stimme)) return;
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      stimme.textContent = 'Vorlesen geht auf diesem Gerät nicht.';
      knopf.setAttribute('aria-pressed', 'false');
      aktiv = null;
      return;
    }
    stimme.textContent = 'Stimme eures Geräts';
    sprechen(ziel, 0);
  }

  /* Vorab erzeugte Aufnahme zum Text (KI-Stimme); bricht sie ab (kein Netz, Datei fehlt), liest die Stimme des Geräts weiter */
  function aufnahme(knopf, ziel, stimme) {
    var T = window.klasseSachsenTon;
    if (!T) return false;
    var spannen = woerter(ziel);
    var text = spannen.map(function (s) { return s.textContent; }).join(' ');
    ton = T.spielen([{ text: text, spans: spannen }], {
      tempo: tempo,
      markiere: function (an) { spannen.forEach(function (s) { s.classList.toggle('ist-dran', s === an); }); },
      ende: function () { ton = null; stoppen(); },
      fehler: function () {
        ton = null;
        if (!aktiv || aktiv.knopf !== knopf) return;
        if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') { stoppen(); return; }
        stimme.textContent = 'Stimme eures Geräts';
        sprechen(ziel, 0);
      },
    });
    if (!ton) return false;
    stimme.textContent = 'Vorlese-Stimme';
    return true;
  }

  /* Liest den Text ab Zeichen „ab“ im gewählten Tempo; eine neue Äußerung macht alle älteren ungültig. */
  function sprechen(ziel, ab) {
    var spannen = woerter(ziel);
    var text = ziel.textContent;
    ab = Math.max(0, Math.min(ab, text.length));
    while (ab > 0 && !/\s/.test(text.charAt(ab - 1))) ab -= 1; // ab Wortanfang weiterlesen
    lauf += 1;
    var mein = lauf;
    synth.cancel();
    var u = new window.SpeechSynthesisUtterance(text.slice(ab));
    u.lang = 'de-DE';
    u.rate = TEMPO[tempo];
    var deutsch = synth.getVoices().filter(function (v) { return /^de/i.test(v.lang); })[0];
    if (deutsch) u.voice = deutsch;
    u.onboundary = function (e) {
      if (mein !== lauf || !aktiv) return;
      if (e.name === undefined || e.name === 'word') { aktiv.pos = ab + e.charIndex; leuchten(spannen, ab + e.charIndex); }
    };
    u.onend = u.onerror = function () { if (mein === lauf) stoppen(); };
    // Chrome verwirft ein speak() direkt nach cancel() gelegentlich; kurz warten, dann nur sprechen, wenn noch gültig
    window.setTimeout(function () { if (mein === lauf && aktiv) synth.speak(u); }, 60);
  }

  document.addEventListener('click', function (e) {
    var knopf = e.target.closest('[data-vorlesen]');
    if (!knopf) return;
    var ziel = document.getElementById(knopf.getAttribute('data-vorlesen'));
    if (!ziel) return;
    if (aktiv && aktiv.knopf === knopf) { stoppen(); return; }
    starten(knopf, ziel);
  });
  document.querySelectorAll('[data-vorlesen]').forEach(function (k) { k.setAttribute('aria-pressed', 'false'); });
  document.addEventListener('vorlesen-stopp', stoppen);
  /* Tempo aus den Einstellungen (andere Ansicht oder anderer Tab) gilt sofort, auch beim laufenden Vorlesen */
  document.addEventListener('einstellungen-geaendert', function (e) {
    if (e.detail && e.detail.name === 'vorlesetempo' && e.detail.wert !== tempo) tempoSetzen(e.detail.wert, false);
  });
  window.addEventListener('pagehide', stoppen);
})();

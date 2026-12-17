/* klasseSachsen · Vorlesen: Knopf [data-vorlesen="<id>"] liest den Text des Elements vor. Eingesprochene Datei (data-audio) geht
   vor; sonst die Stimme des Geräts, als solche beschriftet. Das gesprochene Wort leuchtet mit. Drei Tempi (etwa 100, 130 und
   160 Wörter je Minute), Start auf „Normal“, gemerkt im Gerät. */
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
  var leiste = null;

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
      + '</span><button type="button" data-stopp aria-label="Vorlesen stoppen">' + symbol('stopp') + 'Stopp</button>';
    document.body.appendChild(leiste);
    leiste.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tempo]');
      if (t) {
        tempo = t.getAttribute('data-tempo');
        if (E) E.setzen('vorlesetempo', tempo);
        leiste.querySelectorAll('[data-tempo]').forEach(function (b) { b.setAttribute('aria-pressed', b === t ? 'true' : 'false'); });
        if (audio) audio.playbackRate = TEMPO[tempo];
        if (aktiv && !audio) starten(aktiv.knopf, aktiv.ziel);
      }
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

  function stoppen() {
    if (synth) synth.cancel();
    if (audio) { audio.pause(); audio = null; }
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
    aktiv = { knopf: knopf, ziel: ziel };
    knopf.setAttribute('aria-pressed', 'true');
    l.hidden = false;
    var datei = knopf.getAttribute('data-audio') || ziel.getAttribute('data-audio');
    var stimme = l.querySelector('[data-stimme]');
    if (datei) {
      stimme.textContent = 'Eingesprochen';
      audio = new Audio(datei);
      audio.playbackRate = TEMPO[tempo];
      audio.addEventListener('ended', stoppen);
      audio.play().catch(function () { stoppen(); });
      return;
    }
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') {
      stimme.textContent = 'Vorlesen geht auf diesem Gerät nicht.';
      knopf.setAttribute('aria-pressed', 'false');
      aktiv = null;
      return;
    }
    stimme.textContent = 'Stimme eures Geräts';
    var spannen = woerter(ziel);
    var u = new window.SpeechSynthesisUtterance(ziel.textContent);
    u.lang = 'de-DE';
    u.rate = TEMPO[tempo];
    var deutsch = synth.getVoices().filter(function (v) { return /^de/i.test(v.lang); })[0];
    if (deutsch) u.voice = deutsch;
    u.onboundary = function (e) { if (e.name === undefined || e.name === 'word') leuchten(spannen, e.charIndex); };
    u.onend = stoppen;
    u.onerror = stoppen;
    synth.speak(u);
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
  window.addEventListener('pagehide', stoppen);
})();

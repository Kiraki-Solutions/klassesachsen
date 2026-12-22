/* klasseSachsen · Geräteprüfung und Fassungshinweis, in jeder Ansicht (eingefügt von _quelle/robust.mjs).
   1. Geräteprüfung: fehlt dem Browser etwas, das die App braucht, oder ist das System zu alt, steht oben ein
      Hinweis mit der Liste der Geräte, auf denen klasseSachsen läuft. Bewusst ES5, damit die Prüfung auch auf alten Geräten läuft.
   2. Neue Fassung: liegt eine neue Fassung bereit, erscheint „Neue Fassung verfügbar – neu laden“; nie während ein
      Minispiel läuft, dann erst danach. Erst der Knopf übernimmt die neue Fassung (sw.js wartet darauf). */
(function () {
  'use strict';
  var GERAETE = ['iPad und iPhone ab iOS 16.4', 'Android-Tablets und -Handys ab Android 10 mit aktuellem Chrome',
    'Computer mit aktuellem Chrome, Edge, Firefox oder Safari'];

  function css(eigenschaft, wert) { return !!(window.CSS && window.CSS.supports && window.CSS.supports(eigenschaft, wert)); }
  function systemZuAlt() {
    var ua = navigator.userAgent || '';
    var ios = /(?:iPhone|iPad|iPod).*? OS (\d+)_(\d+)/.exec(ua);
    if (ios && (Number(ios[1]) < 16 || (Number(ios[1]) === 16 && Number(ios[2]) < 4))) return true;
    var android = /Android (\d+)/.exec(ua);
    return !!(android && Number(android[1]) < 10);
  }
  // Gesperrter Speicher wirft schon beim Zugriff (SecurityError); das Gerät ist dann nicht zu alt, den Hinweis dazu gibt spielwelt/spielstand.js
  function speicherDa() {
    try { return 'localStorage' in window && window.localStorage !== undefined; } catch (f) { return true; }
  }
  function fehlt() {
    return systemZuAlt() || !window.Promise || !window.fetch || !speicherDa() || !css('display', 'grid')
      || !css('color', 'color-mix(in srgb, red 50%, blue)') || !css('inset', '0');
  }

  function geraetHinweis() {
    var weiter = false;
    try { weiter = window.sessionStorage.getItem('klassesachsen-geraet-weiter') === 'ja'; } catch (f) { weiter = false; }
    if (weiter) return;
    var box = document.createElement('section');
    box.className = 'geraet-hinweis';
    box.setAttribute('role', 'alert');
    box.setAttribute('aria-labelledby', 'geraet-titel');
    var punkte = '';
    for (var i = 0; i < GERAETE.length; i++) punkte += '<li>' + GERAETE[i] + '</li>';
    box.innerHTML = '<h2 id="geraet-titel">Dieses Gerät ist zu alt für klasseSachsen</h2>'
      + '<p>Manches wird falsch angezeigt oder geht nicht. Am besten nehmt ihr ein anderes Gerät. klasseSachsen läuft auf:</p>'
      + '<ul>' + punkte + '</ul>'
      + '<button type="button" class="neben" data-geraet-weiter>Trotzdem versuchen</button>';
    document.body.insertBefore(box, document.body.firstChild);
    box.querySelector('[data-geraet-weiter]').addEventListener('click', function () {
      try { window.sessionStorage.setItem('klassesachsen-geraet-weiter', 'ja'); } catch (f) { box.setAttribute('data-nur-diese-seite', 'ja'); }
      box.parentNode.removeChild(box);
    });
  }

  /* ---------- Neue Fassung ---------- */
  /* Der Hinweis kam auf der Station vor dem Spiel und blieb im Spiel stehen; bei 1440 lag er über der
     Hauptaktion. Jetzt: auf einer Station erst, wenn das Minispiel geschafft ist; anderswo nie, solange ein Minispiel offen
     ist (jeder Zustand außer „geschafft“ und „fehlt“); beginnt ein Spiel, verschwindet er wieder; liegt er über der
     Hauptaktion, rückt er nach oben bzw. auf die andere Seite. */
  var wartend = null, gezeigt = false, hinweis = null;
  function spielOffen() {
    if (document.querySelector('dialog[open]')) return true;
    var spiele = document.querySelectorAll('.ms');
    for (var i = 0; i < spiele.length; i++) {
      var z = spiele[i].getAttribute('data-zustand');
      if (z !== 'geschafft' && z !== 'fehlt') return true;
    }
    if (document.body && /(^|\s)sw-station(\s|$)/.test(document.body.className)) {
      return !document.querySelector('.ms[data-zustand="geschafft"]');
    }
    return false;
  }
  function ueberlappt(a, b) {
    return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  }
  function platzieren() {
    if (!hinweis || !hinweis.parentNode) return;
    // Lage mit den wenigsten verdeckten Bedienteilen und Texten: zuerst unten rechts, dann in 32-px-Schritten nach oben, rechts und links;
    // die Hauptaktion zu verdecken wiegt am schwersten. Kein freier Platz: die Lage mit dem kleinsten Schaden.
    var ziele = document.querySelectorAll('a[href], button, input, select, textarea, summary, [data-hauptaktion], h1, h2, h3, p, li, img');
    var kaesten = [];
    for (var k = 0; k < ziele.length; k++) {
      if (hinweis.contains(ziele[k])) continue;
      var kr = ziele[k].getBoundingClientRect();
      if (!kr.width || !kr.height || kr.bottom < 0 || kr.top > window.innerHeight) continue;
      if (window.getComputedStyle(ziele[k]).visibility === 'hidden') continue;
      kaesten.push([kr, ziele[k].hasAttribute('data-hauptaktion') ? 1000 : 1]);
    }
    hinweis.className = 'fassung-hinweis';
    hinweis.style.top = ''; hinweis.style.bottom = '';
    var hoehe = hinweis.getBoundingClientRect().height, rand = 12;
    var lagen = [null];
    for (var y = window.innerHeight - hoehe - rand - 32; y >= rand; y -= 32) lagen.push(y);
    var beste = null, besteWert = Infinity;
    for (var s = 0; s < 2; s++) {
      for (var l = 0; l < lagen.length; l++) {
        hinweis.className = 'fassung-hinweis' + (s ? ' fassung-hinweis--links' : '');
        if (lagen[l] === null) { hinweis.style.top = ''; hinweis.style.bottom = ''; }
        else { hinweis.style.top = lagen[l] + 'px'; hinweis.style.bottom = 'auto'; }
        var r = hinweis.getBoundingClientRect(), wert = 0;
        for (var i = 0; i < kaesten.length; i++) if (ueberlappt(r, kaesten[i][0])) wert += kaesten[i][1];
        if (wert === 0) return;
        if (wert < besteWert) { besteWert = wert; beste = [s, lagen[l]]; }
      }
    }
    hinweis.className = 'fassung-hinweis' + (beste[0] ? ' fassung-hinweis--links' : '');
    if (beste[1] === null) { hinweis.style.top = ''; hinweis.style.bottom = ''; }
    else { hinweis.style.top = beste[1] + 'px'; hinweis.style.bottom = 'auto'; }
  }
  function pruefen() {
    if (!wartend) return;
    if (spielOffen()) {
      if (hinweis && hinweis.parentNode) hinweis.parentNode.removeChild(hinweis);
      return;
    }
    if (!hinweis) {
      hinweis = document.createElement('div');
      hinweis.className = 'fassung-hinweis';
      hinweis.setAttribute('role', 'status');
      hinweis.innerHTML = '<p>Neue Fassung verfügbar</p><button type="button" class="neben" data-fassung-laden>Neu laden</button>';
      hinweis.querySelector('[data-fassung-laden]').addEventListener('click', function () {
        if (wartend) wartend.postMessage('fassung-uebernehmen');
        else window.location.reload();
      });
    }
    if (!hinweis.parentNode) document.body.appendChild(hinweis);
    platzierenBald(); // auch wenn sich die Seite darunter ändert (z. B. Karte „Geschafft“ erscheint)
    gezeigt = true;
  }
  var geplant = false;
  function platzierenBald() {
    if (geplant) return;
    geplant = true;
    window.setTimeout(function () { geplant = false; platzieren(); }, 150);
  }
  var beobachter = null;
  function fassungZeigen() {
    if (!wartend) return;
    pruefen();
    if (beobachter || !window.MutationObserver) return;
    beobachter = new window.MutationObserver(function () { pruefen(); });
    beobachter.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-zustand', 'data-hauptaktion', 'open'] });
    window.addEventListener('resize', platzierenBald);
    window.addEventListener('scroll', platzierenBald, { passive: true });
  }
  function beobachten(reg) {
    if (!reg) return;
    if (reg.waiting && navigator.serviceWorker.controller) { wartend = reg.waiting; fassungZeigen(); }
    reg.addEventListener('updatefound', function () {
      var neu = reg.installing;
      if (!neu) return;
      neu.addEventListener('statechange', function () {
        if (neu.state === 'installed' && navigator.serviceWorker.controller) { wartend = neu; fassungZeigen(); }
      });
    });
  }

  function start() {
    if (fehlt()) geraetHinweis();
    if (!('serviceWorker' in navigator)) return;
    var neuGeladen = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!gezeigt || neuGeladen) return;
      neuGeladen = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      beobachten(reg);
      // ohne Netz scheitert die Nachfrage erwartbar; die nächste Seite fragt wieder
      return reg.update().catch(function () { document.documentElement.setAttribute('data-fassung-pruefung', 'ohne-netz'); });
    }).catch(function (grund) { if (window.console) window.console.warn('Service Worker', grund); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

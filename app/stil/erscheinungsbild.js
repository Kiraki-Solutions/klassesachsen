/* klasseSachsen · Erscheinungsbild vor dem ersten Zeichnen setzen (synchron im Kopf, externe Datei wegen CSP).
   Die Werte jedes Themas stehen in stil/erscheinungsbild.css. Gewählt wird über ?thema=<id> oder die Themenwahl
   (stil/rahmen.js); die Wahl bleibt im Browser gespeichert. Unbekannte Werte fallen auf das Startthema zurück,
   weil :root die Werte von „start“ trägt. */
(function () {
  'use strict';
  var SCHLUESSEL = 'klassesachsen-thema';
  var GUELTIG = /^[a-z0-9-]{1,32}$/;
  var wahl = null;
  try {
    var ausAdresse = new URLSearchParams(location.search).get('thema');
    if (ausAdresse && GUELTIG.test(ausAdresse)) {
      wahl = ausAdresse;
      localStorage.setItem(SCHLUESSEL, ausAdresse);
    } else {
      wahl = localStorage.getItem(SCHLUESSEL);
    }
  } catch (fehler) {
    wahl = null; // ohne Speicher (z. B. gesperrte Cookies) gilt das Startthema
  }
  if (wahl && GUELTIG.test(wahl)) document.documentElement.setAttribute('data-thema', wahl);

  // Redaktion → App: Figurname, Logo und angekündigte Wartung aus dem Speicher dieses Browsers.
  // Im Produkt liefert der Server diese Werte; die Arbeitsansichten (body.arbeit-seite) bleiben unverändert.
  function lesen(schluessel) { try { return JSON.parse(localStorage.getItem(schluessel) || 'null'); } catch (fehler) { return null; } }
  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.classList.contains('arbeit-seite')) return;
    var g = lesen('klassesachsen-gestaltung');
    if (g && g.figur && g.figur !== 'Ruprecht') {
      var gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), knoten = [];
      while (gang.nextNode()) if (gang.currentNode.nodeValue.indexOf('Ruprecht') > -1) knoten.push(gang.currentNode);
      knoten.forEach(function (k) { k.nodeValue = k.nodeValue.split('Ruprecht').join(g.figur); });
      Array.prototype.forEach.call(document.querySelectorAll('[alt*="Ruprecht"], [aria-label*="Ruprecht"]'), function (el) {
        ['alt', 'aria-label'].forEach(function (a) { var v = el.getAttribute(a); if (v) el.setAttribute(a, v.split('Ruprecht').join(g.figur)); });
      });
    }
    if (g && g.logo && /^data:image\/(png|webp|svg\+xml);/.test(g.logo)) {
      Array.prototype.forEach.call(document.querySelectorAll('img[src$="sbg-schloesserland-logo.svg"]'), function (img) { img.src = g.logo; });
    }
    // Hilfe: Kontakt bei Störungen aus der Redaktion, Zeiten wie in der Redaktion angegeben
    if (g && g.mail && /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(g.mail)) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-kontakt-mail-app]'), function (a) { a.textContent = g.mail; a.href = 'mailto:' + g.mail; });
    }
    if (g && g.tel && /^\+?[0-9 ()\/-]{6,20}$/.test(g.tel)) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-kontakt-tel-app]'), function (li) {
        var a = li.querySelector('[data-kontakt-tel-link]');
        if (a) { a.textContent = g.tel; a.href = 'tel:' + g.tel.replace(/[^0-9+]/g, ''); }
        li.hidden = false;
      });
    }
    var w = lesen('klassesachsen-wartung');
    if (w && w.text && (!w.bis || new Date(w.bis) > new Date())) {
      var kopf = document.querySelector('header.kopf');
      var band = document.createElement('p');
      band.className = 'wartung-band'; band.setAttribute('role', 'status');
      band.innerHTML = '<b>Geplante Wartung:</b> ';
      band.appendChild(document.createTextNode(w.text + '. Die App ist dann kurz nicht erreichbar.'));
      if (kopf) kopf.insertAdjacentElement('afterend', band); else document.body.insertBefore(band, document.body.firstChild);
    }
  });

  window.klasseSachsenThema = {
    setzen: function (id) {
      if (!GUELTIG.test(id)) return;
      document.documentElement.setAttribute('data-thema', id);
      try {
        localStorage.setItem(SCHLUESSEL, id);
      } catch (fehler) {
        id = String(id); // Wahl gilt dann nur bis zum Neuladen
      }
    },
    aktuell: function () {
      return document.documentElement.getAttribute('data-thema') || 'start';
    }
  };
})();

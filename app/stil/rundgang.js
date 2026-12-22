/* klasseSachsen · „Alle Bildschirme“ (rundgang.html): Kapitelleiste mit Fortschritt, vor und zurück (Knöpfe, Pfeiltasten links und rechts),
   große Ansicht mit Gerätewahl. Ohne dieses Skript bleibt die Seite lesbar: Kapitel sind Sprungmarken, ein Klick aufs Bild öffnet die Datei. */
(function () {
  'use strict';
  /* „Startansicht im Winter“ stellt das Erscheinungsbild im Browser um (stil/erscheinungsbild.js merkt es sich). Zurück im Rundgang oder auf der
     Auswahl gilt wieder das vorige, sonst bliebe die App danach im Winter. Eine Wahl aus der Redaktion bleibt unberührt. */
  var THEMA = 'klassesachsen-thema', VORHER = 'klassesachsen-rundgang-thema';
  function themaMerken() {
    try { if (sessionStorage.getItem(VORHER) === null) sessionStorage.setItem(VORHER, localStorage.getItem(THEMA) || ''); } catch (fehler) { return; } // ohne Speicher haftet auch das Thema nicht
  }
  function themaZurueck() {
    try {
      var vorher = sessionStorage.getItem(VORHER);
      if (vorher === null) return;
      if (vorher) localStorage.setItem(THEMA, vorher); else localStorage.removeItem(THEMA);
      sessionStorage.removeItem(VORHER);
    } catch (fehler) { return; } // wie oben
  }
  window.addEventListener('pageshow', themaZurueck);
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (link) { if (link.search.indexOf('thema=') > -1) themaMerken(); else themaZurueck(); }
  });

  var folien = Array.prototype.slice.call(document.querySelectorAll('.rg-folie'));
  var kapitel = Array.prototype.slice.call(document.querySelectorAll('.rg-kapitel'));
  var leiste = document.querySelector('.rg-leiste');
  var blaettern = document.querySelector('.rg-blaettern');
  var stand = document.querySelector('[data-stand]');
  var dialog = document.querySelector('.rg-gross');
  if (!folien.length || !leiste || !blaettern || !dialog) return;

  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
  var aktuell = -2; // -1: noch vor dem ersten Bildschirm, -2: noch nicht gemessen
  var dahinter = false; // Kapitelauftakt oder Schluss: der letzte Bildschirm liegt schon ganz oben drüber
  var aktivesKapitel = '';

  /* ---------- Stand: welcher Bildschirm, welches Kapitel ---------- */
  function messen() {
    var linie = leiste.offsetHeight + window.innerHeight * 0.4;
    var neu = -1;
    for (var i = 0; i < folien.length; i++) {
      if (folien[i].getBoundingClientRect().top <= linie) neu = i; else break;
    }
    var da = ['', null];
    kapitel.forEach(function (k) {
      var r = k.getBoundingClientRect();
      var anteil = Math.max(0, Math.min(1, (linie - r.top) / r.height));
      var link = leiste.querySelector('[data-zu-kapitel="' + k.getAttribute('data-kapitel') + '"]');
      link.style.setProperty('--anteil', anteil.toFixed(3));
      if (anteil > 0) da = [k.getAttribute('data-kapitel'), link]; // das letzte begonnene gilt
    });
    kapitelSetzen(da[0], da[1]);
    var vorbei = neu >= 0 && folien[neu].getBoundingClientRect().bottom <= linie;
    if (neu === aktuell && vorbei === dahinter) return;
    aktuell = neu;
    dahinter = vorbei;
    blaettern.toggleAttribute('data-anfang', aktuell < 0); // am Handy läge die Leiste sonst auf den Kapiteln
    stand.textContent = Math.min(folien.length, Math.max(1, aktuell + (dahinter ? 2 : 1))) + ' von ' + folien.length;
    blaettern.querySelector('[data-weiter="-1"]').disabled = aktuell < 0;
    blaettern.querySelector('[data-weiter="1"]').disabled = aktuell >= folien.length - 1;
  }
  function kapitelSetzen(id, link) {
    if (id === aktivesKapitel) return;
    aktivesKapitel = id;
    leiste.querySelectorAll('[aria-current]').forEach(function (a) { a.removeAttribute('aria-current'); });
    if (!link) return;
    link.setAttribute('aria-current', 'true');
    var reihe = leiste.querySelector('ul');
    reihe.scrollTo({ left: link.offsetLeft - (reihe.clientWidth - link.offsetWidth) / 2, behavior: ruhig.matches ? 'auto' : 'smooth' });
  }
  var wartet = false;
  function anstossen() {
    if (wartet) return;
    wartet = true;
    window.requestAnimationFrame(function () { wartet = false; messen(); });
  }
  window.addEventListener('scroll', anstossen, { passive: true });
  window.addEventListener('resize', anstossen);

  /* ---------- Vor und zurück ---------- */
  function ansagen(ort, i) { ort.textContent = (i + 1) + ' von ' + folien.length + ': ' + folien[i].querySelector('h3').textContent; }
  function gehe(richtung) {
    var ziel = Math.max(0, Math.min(folien.length - 1, richtung < 0 && dahinter ? aktuell : aktuell + richtung));
    /* weich nur zum Nachbarn unter einer Bildschirmhöhe, sonst sofort (Regel html.rg-nah in rundgang.css) */
    var weg = Math.abs(folien[ziel].getBoundingClientRect().top - leiste.offsetHeight);
    var wurzel = document.documentElement;
    wurzel.classList.toggle('rg-nah', weg < window.innerHeight);
    folien[ziel].scrollIntoView({ block: 'start' });
    wurzel.classList.remove('rg-nah');
    ansagen(document.querySelector('[data-ansage]'), ziel);
  }
  blaettern.hidden = false;
  blaettern.addEventListener('click', function (e) {
    var knopf = e.target.closest('[data-weiter]');
    if (knopf) gehe(Number(knopf.getAttribute('data-weiter')));
  });

  /* ---------- Große Ansicht ---------- */
  var bild = dialog.querySelector('[data-gross-bild]');
  var MASSE = { c: [2160, 1350], t: [1230, 1770], h: [780, 1688] };
  var NAMEN = { c: 'am Computer', t: 'am Tablet', h: 'am Handy' };
  var offen = 0, geraet = 'c', ausloeser = null;
  function zeigen() {
    var f = folien[offen], titel = f.querySelector('h3').textContent;
    bild.removeAttribute('src'); // sonst steht das vorige Bild im neuen Format
    bild.width = MASSE[geraet][0]; bild.height = MASSE[geraet][1];
    bild.alt = titel + ', ' + NAMEN[geraet];
    bild.src = 'bild/rundgang/' + f.getAttribute('data-id') + '-' + geraet + '.webp';
    dialog.setAttribute('data-geraet-an', geraet);
    dialog.querySelector('#rg-gross-titel').textContent = titel;
    dialog.querySelector('[data-gross-nr]').textContent = (offen + 1) + ' von ' + folien.length;
    dialog.querySelectorAll('[data-geraet]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-geraet') === geraet ? 'true' : 'false'); });
    dialog.querySelector('[data-blaettern="-1"]').disabled = offen === 0;
    dialog.querySelector('[data-blaettern="1"]').disabled = offen === folien.length - 1;
  }
  function grossBlaettern(richtung) {
    var ziel = offen + richtung;
    if (ziel < 0 || ziel >= folien.length) return;
    offen = ziel;
    zeigen();
    ansagen(dialog.querySelector('[data-ansage]'), offen);
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-gross]');
    if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      ausloeser = link;
      offen = folien.indexOf(link.closest('.rg-folie'));
      geraet = link.getAttribute('data-gross');
      zeigen();
      dialog.showModal();
      document.documentElement.classList.add('rg-steht');
    }
  });
  dialog.addEventListener('click', function (e) {
    var wahl = e.target.closest('[data-geraet]'), seite = e.target.closest('[data-blaettern]');
    if (wahl) { geraet = wahl.getAttribute('data-geraet'); zeigen(); }
    else if (seite) grossBlaettern(Number(seite.getAttribute('data-blaettern')));
    else if (e.target.closest('[data-zu]') || e.target === dialog || e.target.classList.contains('rg-gross-bild')) dialog.close();
  });
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('rg-steht');
    /* zurück zu dem Bildschirm, den man zuletzt groß gesehen hat */
    var f = folien[offen];
    var ziel = f.contains(ausloeser) ? ausloeser : f.querySelector('[data-gross]');
    if (!f.contains(ausloeser)) f.scrollIntoView({ behavior: 'auto', block: 'start' });
    ziel.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var richtung = e.key === 'ArrowRight' ? 1 : -1;
    e.preventDefault();
    if (dialog.open) grossBlaettern(richtung); else gehe(richtung);
  });

  /* Bildschirme nach der letzten Station der Albrechtsburg: Station vor dem Öffnen als gespielt eintragen, sonst zeigt die App die Sperre */
  document.querySelectorAll('[data-finale-oeffnen]').forEach(function (link) {
    link.addEventListener('click', function () {
      var finale = window.klasseSachsenFinale, spielstand = window.klasseSachsenSpielstand;
      if (!finale || !spielstand) return;
      finale.stand().offen.forEach(function (s) { spielstand.itemHinzu(s.item, { ort: finale.daten.ort, station: s.id }); });
    });
  });

  messen();
})();

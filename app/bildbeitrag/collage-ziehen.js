/* klasseSachsen · Bildbeitrag: Fundstück mit Maus, Finger oder Stift ins Bild ziehen (genutzt von collage.js).
   Aufruf: klasseSachsenZiehen(wurzel, { bild(id), feldVon(id), zeigen(feldKnopf), fallen(id, feld), daneben(id) }).
   Liefert { eben(), abbrechen() }: eben() sagt, ob der nächste Klick noch zum Ziehen gehört und nicht als Antippen zählt. */
(function () {
  'use strict';
  window.klasseSachsenZiehen = function (wurzel, h) {
    var geist = document.querySelector('[data-geist]'), zug = null, letztes = 0;
    var felder = function () { return [].slice.call(wurzel.querySelectorAll('.bb-feld')); };
    var knopfVon = function (f) { return wurzel.querySelector('.bb-feld[data-feld="' + f + '"]'); };

    function ende() {
      zug = null; geist.hidden = true; wurzel.classList.remove('bb-zieht');
      felder().forEach(function (b) { b.classList.remove('bb-feld--ziel'); });
    }
    function start(ev) {
      var b = ev.target.closest('[data-aufnehmen]');
      if (zug || !b || (ev.pointerType === 'mouse' && ev.button !== 0)) return; // zweiter Finger stört den ersten nicht
      zug = { id: b.getAttribute('data-aufnehmen'), x: ev.clientX, y: ev.clientY, an: false, knopf: b, pid: ev.pointerId };
    }
    function losziehen(ev) {
      zug.an = true;
      try { zug.knopf.setPointerCapture(ev.pointerId); } catch (fehler) { zug.knopf.classList.add('bb-ohne-fang'); }
      geist.querySelector('img').src = h.bild(zug.id);
      geist.hidden = false; wurzel.classList.add('bb-zieht');
      var ziel = h.feldVon(zug.id);
      felder().forEach(function (b) { b.classList.toggle('bb-feld--ziel', b.getAttribute('data-feld') === ziel); });
      h.zeigen(knopfVon(ziel)); // am Handy steht das Bild über den Fundstücken: das Zielfeld kommt ins Fenster
    }
    function bewegen(ev) {
      if (!zug || ev.pointerId !== zug.pid) return;
      if (!zug.an && Math.hypot(ev.clientX - zug.x, ev.clientY - zug.y) > 8) losziehen(ev);
      if (!zug.an) return;
      ev.preventDefault();
      geist.style.transform = 'translate(' + (ev.clientX - geist.offsetWidth / 2) + 'px,' + (ev.clientY - geist.offsetHeight / 2) + 'px)';
    }
    /** Fangbereich: Feld unter dem Finger, oder das passende Feld, wenn der Finger nah genug ist. */
    function feldBei(x, y, passend) {
      var el = document.elementFromPoint(x, y), b = el && el.closest('.bb-feld');
      if (b && b.getAttribute('data-feld') !== 'minderheit') return b.getAttribute('data-feld');
      var p = knopfVon(passend).getBoundingClientRect(), r = Math.max(p.width, 100) * 0.75;
      return Math.hypot(x - (p.left + p.width / 2), y - (p.top + p.height / 2)) <= r ? passend : null;
    }
    function loslassen(ev) {
      if (!zug || ev.pointerId !== zug.pid) return;
      var war = zug; ende();
      if (!war.an) return;
      letztes = Date.now();
      var f = feldBei(ev.clientX, ev.clientY, h.feldVon(war.id));
      if (f) h.fallen(war.id, f, ev.clientX, ev.clientY); else h.daneben(war.id);
    }
    wurzel.addEventListener('pointerdown', start);
    wurzel.addEventListener('pointermove', bewegen);
    wurzel.addEventListener('pointerup', loslassen);
    wurzel.addEventListener('pointercancel', function (ev) { if (zug && ev.pointerId === zug.pid) ende(); });
    return { eben: function () { return Date.now() - letztes < 350; }, abbrechen: function () { var an = !!(zug && zug.an); if (an) ende(); return an; } };
  };
})();

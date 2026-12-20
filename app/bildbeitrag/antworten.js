/* klasseSachsen · Finale „Was ist sächsisch?“: beantwortet die Leitfrage aus dem Bild der Gruppe. Zählt je Ort die Fundstücke im
   Bild (sechs Felder und die Mitte), zeigt genau diese Bilder in der Karte des Orts und sagt, warum ein Fundstück in der Mitte liegt.
   Keine Rangfolge der Orte: die Reihenfolge der Karten bleibt fest. Genutzt von collage.js (bei jeder Änderung) und freigabe.js. */
(function () {
  'use strict';
  var I = window.klasseSachsenItems, C = window.klasseSachsenCollage;
  if (!I || !C) return;
  var EINFACH = document.documentElement.getAttribute('data-einst-sprache') === 'einfach';
  var T = function (normal, einfach) { return EINFACH ? einfach : normal; };
  var HERZ = { wappen: 'In der Mitte', burgfenster: 'In der Rosette', teller: 'In der Mitte' };
  var WIE_VIELE = { 1: T('In eurem Bild steckt eine davon.', 'Euer Bild zeigt eine davon.'), 2: T('In eurem Bild stecken zwei davon.', 'Euer Bild zeigt zwei davon.'),
    3: T('In eurem Bild stecken alle drei.', 'Euer Bild zeigt alle drei.') };
  function haende(n) { return n + (n === 1 ? ' Hand' : ' Hände'); }
  function feldName(id) { return I.felder.filter(function (f) { return f.id === id; })[0].name; }

  /** Fundstücke im Bild: die belegten Felder in fester Reihenfolge, zuletzt die Mitte; jedes einmal. */
  function imBild(plan) {
    var liste = I.felder.map(function (f) { return plan.felder[f.id]; }), da = {};
    return liste.concat([C.minderheit(plan)]).filter(function (e) {
      if (!e || !e.id || da[e.id] || !I.item(e.id)) return false;
      da[e.id] = true; return true;
    });
  }
  /** Platz zwei und der Grund dafür, in Alltagssprache; '' ohne Fundstück in der Mitte. */
  function mitteSatz(plan) {
    var m = C.minderheit(plan), mi = m && I.item(m.id);
    if (!mi) return '';
    // Beispielbilder nennen nur das Fundstück: Feld und Gewinner ergeben sich aus dem Feld des Fundstücks
    var f = m.feld || mi.feld, sieger = m.sieger || (plan.felder[f] && plan.felder[f].id), ms = sieger && sieger !== m.id && I.item(sieger);
    var anfang = HERZ[plan.vorlage] + ': ' + mi.name;
    if (!ms) return anfang + '.';
    if (EINFACH) return anfang + '. Das war Platz zwei im Feld ' + feldName(f) + '.';
    return anfang + (m.feld ? ', ' + haende(m.stimmen) : '') + '. Knapp verloren im Feld ' + feldName(f) + ' gegen ' + ms.name + (m.feld ? ' (' + haende(m.siegerStimmen) + ').' : '.');
  }
  function bild(e) {
    var b = document.createElement('img');
    b.src = 'bildbeitrag/items/' + C.bildSchluessel(e.id, e.seite) + '.webp';
    b.width = 768; b.height = 768; b.alt = ''; b.decoding = 'async';
    return b;
  }
  /** Karten der drei Orte und der Satz darüber */
  function zeigen(plan) {
    var karten = document.querySelectorAll('.bb-antwort-karte'); if (!karten.length) return;
    var alle = imBild(plan), orte = 0;
    karten.forEach(function (k) {
      var ort = k.getAttribute('data-antwort'), meine = alle.filter(function (e) { return I.item(e.id).ort === ort; });
      var bilder = k.querySelector('[data-eigene-bilder]'), text = k.querySelector('[data-eigen]'), stand = meine.map(function (e) { return C.bildSchluessel(e.id, e.seite); }).join(' ');
      if (meine.length) orte++;
      if (!k.bbBeispiel) k.bbBeispiel = [].slice.call(bilder.children);
      if (k.getAttribute('data-stand') !== stand) { k.setAttribute('data-stand', stand); bilder.replaceChildren.apply(bilder, meine.length ? meine.map(bild) : k.bbBeispiel); }
      bilder.style.setProperty('--n', Math.max(3, meine.length));
      k.setAttribute('data-im-bild', meine.length ? 'ja' : 'nein');
      text.textContent = meine.length ? meine.length + (meine.length === 1 ? ' Fundstück' : ' Fundstücke') + ' im Bild' : 'Noch kein Fundstück im Bild';
      text.hidden = false;
    });
    document.querySelectorAll('[data-antworten-satz]').forEach(function (p) {
      p.textContent = T('Drei Orte, drei Antworten. ', 'Drei Orte geben drei Antworten. ') + (WIE_VIELE[orte] || T('Welche steckt in eurem Bild?', 'Welche passt zu eurem Bild?'));
    });
  }
  window.klasseSachsenAntworten = { zeigen: zeigen, mitteSatz: mitteSatz };
})();
